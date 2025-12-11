// Get DOM elements
const rawLogsTextarea = document.getElementById("raw-logs");
const cleanedLogsTextarea = document.getElementById("cleaned-logs");
const cleanButton = document.getElementById("clean-btn");
const copyButton = document.getElementById("copy-btn");

// Helper function to parse JS object string to actual object
function parseJsObject(str) {
  try {
    // Try using Function constructor to evaluate the object
    return new Function("return " + str)();
  } catch (e) {
    return null;
  }
}

// Clean logs function
function cleanLogs(rawLogs) {
  if (!rawLogs || rawLogs.trim() === "") {
    return "";
  }

  let text = rawLogs;

  // Step 1: Remove bundle paths with query parameters and line numbers
  text = text.replace(/[^\s]+\.bundle(\?[^\s]*)?:\d+/gi, " ");
  text = text.replace(/[^\s]+\.bundle(\?[^\s]*)?/gi, " ");
  text = text.replace(/[^\s]+\.bundle\.js[^\s]*/gi, " ");

  // Step 2: Remove [[Prototype]]: Object
  text = text.replace(/\[\[Prototype\]\]:\s*Object/gi, " ");

  // Step 3: Remove standalone line numbers
  text = text.replace(/:\d+(:\d+)?(?=\s|$)/g, " ");
  text = text.replace(/\(\d+:\d+\)/g, " ");
  text = text.replace(/\[\d+:\d+\]/g, " ");
  text = text.replace(/\s+line\s+\d+/gi, " ");

  // Step 4: Remove URLs
  text = text.replace(/https?:\/\/[^\s]+/gi, " ");
  text = text.replace(/file:\/\/\/[^\s]+/gi, " ");
  text = text.replace(/www\.[^\s]+/gi, " ");

  // Step 5: Remove file paths
  text = text.replace(/\/[^\s]*node_modules[^\s]*/gi, " ");
  text = text.replace(/\/var\/containers[^\s]*/gi, " ");
  text = text.replace(/\/Users\/[^\s]*\/[^\s]*\.(js|jsx|ts|tsx)[^\s]*/gi, " ");
  text = text.replace(/\/[^\s]*\/[^\s]*\.(js|jsx|ts|tsx|json)[^\s]*/gi, " ");

  // Step 6: Normalize whitespace but preserve structure
  text = text.replace(/\s+/g, " ").trim();

  // Step 7: Extract timerState entries
  const result = [];

  // Find all "timerState" positions first
  const regex = /timerState\s+/gi;
  const matches = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    matches.push({
      index: match.index,
      length: match[0].length,
    });
  }

  // Process each timerState entry
  for (let i = 0; i < matches.length; i++) {
    const currentMatch = matches[i];
    const startPos = currentMatch.index + currentMatch.length;
    const endPos = i < matches.length - 1 ? matches[i + 1].index : text.length;

    const content = text.substring(startPos, endPos).trim();

    // Process this timerState entry
    if (/^null\s*$/i.test(content)) {
      result.push("timerState null");
    } else {
      // Try to extract object
      // Look for object pattern: { ... } - match balanced braces
      let braceCount = 0;
      let objEnd = -1;
      if (content.startsWith("{")) {
        for (let j = 0; j < content.length; j++) {
          if (content[j] === "{") braceCount++;
          else if (content[j] === "}") {
            braceCount--;
            if (braceCount === 0) {
              objEnd = j + 1;
              break;
            }
          }
        }
      }

      const objMatch =
        objEnd > 0
          ? [content.substring(0, objEnd), content.substring(0, objEnd)]
          : null;

      if (objMatch) {
        // Found an object, try to reconstruct it
        let objStr = objMatch[1];
        const afterObj = content.substring(objMatch[0].length);

        // Extract all properties from the entire content
        const allProps = {};

        // First, try to get properties from the object string itself
        const propsInObj = objStr.match(/(\w+):\s*([^,}]+)/g);
        if (propsInObj) {
          propsInObj.forEach((prop) => {
            const [key, val] = prop.split(":").map((s) => s.trim());
            allProps[key] = val;
          });
        }

        // Then get properties listed separately after the object
        // Properties might be without spaces: "duration: 60isPaused: true"
        // Match pattern: key: value where value ends before next "key:" pattern
        const keyValueRegex = /(\w+):\s*(\d+|true|false|null)(?=\w+:|$)/g;
        let keyValueMatch;
        while ((keyValueMatch = keyValueRegex.exec(afterObj)) !== null) {
          const key = keyValueMatch[1];
          const val = keyValueMatch[2];
          allProps[key] = val;
        }

        // Build the object
        if (Object.keys(allProps).length > 0) {
          const obj = {};
          for (const [key, val] of Object.entries(allProps)) {
            // Parse value
            if (val === "null") obj[key] = null;
            else if (val === "true") obj[key] = true;
            else if (val === "false") obj[key] = false;
            else if (/^\d+$/.test(val)) obj[key] = parseInt(val, 10);
            else if (/^\d+\.\d+$/.test(val)) obj[key] = parseFloat(val);
            else obj[key] = val;
          }

          const formatted = JSON.stringify(obj, null, 2);
          result.push("timerState " + formatted);
        } else {
          // Try to parse the object string directly
          try {
            const cleanObjStr = objStr
              .replace(/…|\.\.\./g, "")
              .replace(/,(\s*[}])/g, "$1");
            const obj = parseJsObject(cleanObjStr);
            if (obj && typeof obj === "object") {
              const formatted = JSON.stringify(obj, null, 2);
              result.push("timerState " + formatted);
            } else {
              result.push("timerState " + content);
            }
          } catch (e) {
            result.push("timerState " + content);
          }
        }
      } else {
        // No object found, just add the content
        result.push("timerState " + content);
      }
    }
  }

  // If no timerState found, return empty or try to find objects
  if (result.length === 0) {
    return "";
  }

  return result.join("\n\n");
}

// Event listener for clean button
cleanButton.addEventListener("click", () => {
  const rawLogs = rawLogsTextarea.value;
  const cleaned = cleanLogs(rawLogs);

  cleanedLogsTextarea.value = cleaned;

  // Show copy button if there's cleaned content
  if (cleaned) {
    copyButton.style.display = "block";
  } else {
    copyButton.style.display = "none";
  }
});

// Event listener for copy button
copyButton.addEventListener("click", async () => {
  const cleaned = cleanedLogsTextarea.value;

  try {
    await navigator.clipboard.writeText(cleaned);
    copyButton.textContent = "Copied!";
    setTimeout(() => {
      copyButton.textContent = "Copy to Clipboard";
    }, 2000);
  } catch (err) {
    console.error("Failed to copy:", err);
    // Fallback for older browsers
    cleanedLogsTextarea.select();
    document.execCommand("copy");
    copyButton.textContent = "Copied!";
    setTimeout(() => {
      copyButton.textContent = "Copy to Clipboard";
    }, 2000);
  }
});

// Allow Enter key to trigger clean (Ctrl+Enter or Cmd+Enter)
rawLogsTextarea.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    cleanButton.click();
  }
});
