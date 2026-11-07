import assert from "node:assert";
import {
  scanAndMatchBrackets,
  findBracketAtPosition,
  PREDEFINED_PALETTES,
} from "../lib/json/bracketMatcher";
import { validateJson } from "../lib/json/validator";
import { formatJson, minifyJson, attemptRepairJson } from "../lib/json/formatter";
import { getJsonPathAtOffset } from "../lib/json/jsonPath";
import { computeJsonStatistics } from "../lib/json/statistics";
import { jsonToXml, jsonToCsv, jsonToYaml } from "../lib/json/converters";

console.log("=================================================");
console.log("Running Comprehensive JSON Studio Test Suite");
console.log("=================================================\n");

let passedCount = 0;
let totalCount = 0;

function test(name: string, fn: () => void) {
  totalCount++;
  try {
    fn();
    console.log(`✓ Test ${totalCount}: ${name}`);
    passedCount++;
  } catch (err: unknown) {
    console.error(`✗ Test ${totalCount} FAILED: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// 1. Valid JSON formatting
test("Valid JSON formatting (2 spaces, 4 spaces, tabs, minification)", () => {
  const raw = '{"a":1,"b":[true,false],"c":{"nested":"value"}}';
  const formatted2 = formatJson(raw, { indent: "2-spaces" });
  assert(formatted2.includes('  "a": 1'));

  const formatted4 = formatJson(raw, { indent: "4-spaces" });
  assert(formatted4.includes('    "a": 1'));

  const formattedTabs = formatJson(raw, { indent: "tabs" });
  assert(formattedTabs.includes('\t"a": 1'));

  const minified = minifyJson(formatted2);
  assert.strictEqual(minified, raw);
});

// 2. Invalid JSON validation & line/col
test("Invalid JSON validation (accurate line, col & error message)", () => {
  const invalidJson = '{\n  "name": "tester",\n  "count": 123,\n}'; // trailing comma
  const res = validateJson(invalidJson);
  assert.strictEqual(res.isValid, false);
  assert(res.error !== null);
  assert(res.error.line >= 3);
  assert(res.hint?.includes("Trailing comma"));
});

// 3. Deeply nested JSON structures
test("Deeply nested JSON structures (Levels 1 to 6)", () => {
  const deepJson = '{"l1":{"l2":{"l3":{"l4":{"l5":{"l6":[1,2,3]}}}}}}';
  const result = scanAndMatchBrackets(deepJson);
  assert.strictEqual(result.unmatched.length, 0);
  assert.strictEqual(result.pairs.length, 7); // 6 objects + 1 array

  // Check nesting depths
  const levels = result.pairs.map((p) => p.level);
  assert.deepStrictEqual(levels, [7, 6, 5, 4, 3, 2, 1]);
});

// 4. Empty objects and arrays
test("Empty objects and arrays", () => {
  const emptyJson = '{"emptyObj":{},"emptyArr":[]}';
  const result = scanAndMatchBrackets(emptyJson);
  assert.strictEqual(result.unmatched.length, 0);
  assert.strictEqual(result.pairs.length, 3);
});

// 5. Large JSON documents
test("Large JSON document performance and bracket matching", () => {
  const largeArray = Array.from({ length: 500 }, (_, i) => ({
    id: i,
    title: `Item ${i}`,
    tags: ["tech", "monaco", "bracket"],
    meta: { active: i % 2 === 0, score: i * 1.5 },
  }));
  const largeJson = JSON.stringify(largeArray, null, 2);
  const startTime = Date.now();
  const result = scanAndMatchBrackets(largeJson);
  const duration = Date.now() - startTime;

  assert.strictEqual(result.unmatched.length, 0);
  assert(result.pairs.length > 1500);
  assert(duration < 100, `Large scan took ${duration}ms (must be < 100ms)`);
});

// 6. Brackets inside strings
test("Brackets inside strings are correctly ignored", () => {
  const strWithBrackets = '{"message": "Look at these brackets: { and } and [ and ] and ( ) here"}';
  const result = scanAndMatchBrackets(strWithBrackets);
  // Only the outer object { } should be detected as brackets
  assert.strictEqual(result.pairs.length, 1);
  assert.strictEqual(result.pairs[0].open.char, "{");
  assert.strictEqual(result.pairs[0].close.char, "}");
  assert.strictEqual(result.unmatched.length, 0);
});

// 7. Escaped quotation marks
test("Escaped quotation marks handling inside strings", () => {
  const escapedQuotes = '{"quote": "She said: \\"Hello {world} [!]\\" inside string"}';
  const result = scanAndMatchBrackets(escapedQuotes);
  assert.strictEqual(result.pairs.length, 1);
  assert.strictEqual(result.unmatched.length, 0);
});

// 8. Missing closing brackets detection
test("Missing closing brackets detected as unmatched", () => {
  const unclosed = '{\n  "items": [1, 2, 3\n}'; // missing closing ]
  const result = scanAndMatchBrackets(unclosed);
  assert(result.unmatched.length > 0);
  const hasSquareUnmatched = result.unmatched.some((t) => t.char === "[");
  assert(hasSquareUnmatched);
});

// 9. Extra closing brackets detection
test("Extra closing brackets detected as unmatched", () => {
  const extraClosing = '{"valid": true}}';
  const result = scanAndMatchBrackets(extraClosing);
  assert.strictEqual(result.pairs.length, 1);
  assert.strictEqual(result.unmatched.length, 1);
  assert.strictEqual(result.unmatched[0].char, "}");
  assert.strictEqual(result.unmatched[0].isUnmatched, true);
});

// 10. Matching bracket identification
test("Matching bracket identification at cursor position", () => {
  const json = '{\n  "arr": [1, 2]\n}';
  const result = scanAndMatchBrackets(json);
  // Bracket at line 2 col 10 is '['
  const bracket = findBracketAtPosition(result.allTokens, 2, 11);
  assert(bracket !== null);
  assert.strictEqual(bracket.char, "[");
  assert(bracket.matchedWith !== undefined);
  assert.strictEqual(bracket.matchedWith.char, "]");
});

// 11. Color consistency between opening and closing brackets
test("Color consistency: opening and closing brackets have identical nesting levels", () => {
  const json = '{"a": {"b": [1, {"c": 2}]}}';
  const result = scanAndMatchBrackets(json);
  for (const pair of result.pairs) {
    assert.strictEqual(pair.open.level, pair.close.level);
    assert.strictEqual(pair.open.level, pair.level);
  }
});

// 12. Custom bracket color palettes
test("Bracket color palettes configuration", () => {
  assert(PREDEFINED_PALETTES.length >= 4);
  const classic = PREDEFINED_PALETTES.find((p) => p.id === "vscode-default");
  assert(classic !== undefined);
  assert.strictEqual(classic.colors.length, 6);
});

// 13. JSON path accuracy (dot notation and array indexing)
test("JSON path calculation accuracy", () => {
  const sample = JSON.stringify(
    {
      user: {
        profile: {
          address: {
            city: "Kochi",
          },
        },
      },
      projects: [{ name: "JSON Formatter", technologies: ["Next.js", "TypeScript"] }],
    },
    null,
    2
  );

  // Offset near "city"
  const cityOffset = sample.indexOf('"city"');
  const pathInfo = getJsonPathAtOffset(sample, cityOffset + 2);
  assert.strictEqual(pathInfo.dotPath, "user.profile.address.city");

  // Offset near "TypeScript"
  const tsOffset = sample.indexOf('"TypeScript"');
  const tsPathInfo = getJsonPathAtOffset(sample, tsOffset + 2);
  assert.strictEqual(tsPathInfo.dotPath, "projects[0].technologies[1]");
});

// 14. JSON repair utility
test("JSON Auto-Repair (quotes, trailing commas, unquoted keys, kebab-case, URLs, apostrophes)", () => {
  const broken = `{\n  title: 'Awesome App',\n  version: 1,\n  url: "https://example.com//test/*123*/",\n  note: "don't break can't break",\n  content-type: 'application/json',\n  // trailing comma\n  items: [1, 2, ],\n}`;
  const repaired = attemptRepairJson(broken);
  const parsed = JSON.parse(repaired);
  assert.strictEqual(parsed.title, "Awesome App");
  assert.strictEqual(parsed.version, 1);
  assert.strictEqual(parsed.url, "https://example.com//test/*123*/");
  assert.strictEqual(parsed.note, "don't break can't break");
  assert.strictEqual(parsed["content-type"], "application/json");
  assert.deepStrictEqual(parsed.items, [1, 2]);
});

test("JSON Auto-Repair (unclosed brackets, missing commas, Python literals, code fences)", () => {
  // Test unclosed bracket and missing comma
  const unclosed = `{\n  "service": "api"\n  "items": [1, 2, 3\n}`;
  const repaired1 = attemptRepairJson(unclosed);
  const parsed1 = JSON.parse(repaired1);
  assert.strictEqual(parsed1.service, "api");
  assert.deepStrictEqual(parsed1.items, [1, 2, 3]);

  // Test Python dictionary
  const pyDict = `{"active": True, "count": None, "archived": False}`;
  const repaired2 = attemptRepairJson(pyDict);
  const parsed2 = JSON.parse(repaired2);
  assert.strictEqual(parsed2.active, true);
  assert.strictEqual(parsed2.count, null);
  assert.strictEqual(parsed2.archived, false);

  // Test Markdown fence and var assignment
  const mdWrapped = '```json\nconst data = { "id": 100 };\n```';
  const repaired3 = attemptRepairJson(mdWrapped);
  const parsed3 = JSON.parse(repaired3);
  assert.strictEqual(parsed3.id, 100);
});

// 15. Validation diagnostic hint accuracy
test("Validation diagnostic hint accuracy with apostrophes inside valid strings", () => {
  const text = `{\n  "description": "It's a great product",\n  "items": [1, 2, ]\n}`;
  const res = validateJson(text);
  assert.strictEqual(res.isValid, false);
  assert(res.hint?.includes("Trailing comma"), `Expected trailing comma hint, got: ${res.hint}`);
});

// 16. Converters (XML, CSV, YAML)
test("JSON to XML, CSV, YAML converters", () => {
  const data = JSON.stringify([
    { id: 1, name: "Alice", role: "Admin" },
    { id: 2, name: "Bob", role: "Developer" },
  ]);

  const xmlRes = jsonToXml(data);
  assert(xmlRes.success);
  assert(xmlRes.content.includes("<root>"));
  assert(xmlRes.content.includes("<item>"));
  assert(!xmlRes.content.includes("<0>")); // Valid W3C XML tags, not <0>
  assert(xmlRes.content.includes("Alice"));

  const csvRes = jsonToCsv(data);
  assert(csvRes.success);
  assert(csvRes.content.includes("id,name,role"));
  assert(csvRes.content.includes("1,Alice,Admin"));

  const yamlRes = jsonToYaml(data);
  assert(yamlRes.success);
  assert(yamlRes.content.includes("- id: 1"));
  assert(yamlRes.content.includes("name: Alice"));
});

// 17. Structural Statistics
test("JSON structural statistics calculation", () => {
  const json = JSON.stringify({
    a: 1,
    b: "text",
    c: [1, 2, 3],
    d: { inner: true, deep: { value: null } },
  });

  const stats = computeJsonStatistics(json);
  assert(stats !== null);
  assert.strictEqual(stats.objectsCount, 3); // root + d + deep
  assert.strictEqual(stats.arraysCount, 1); // c
  assert.strictEqual(stats.maxDepth, 4);
  assert(stats.characterCount > 0);
  assert(stats.byteSize > 0);
});

console.log(`\n=================================================`);
console.log(`All ${passedCount}/${totalCount} tests passed successfully!`);
console.log(`=================================================`);
