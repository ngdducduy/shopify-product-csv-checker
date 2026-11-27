# Shopify Product CSV Checker

A small browser utility for reviewing Shopify product CSVs before import. It runs locally, without a Shopify account or a server. Files stay in the browser.

## Use the checker

1. Download and extract the project. Open `index.html` in your browser.
2. Click **Try sample** to see two findings on line 3: a repeated SKU and a blank price. The last row adds a product image and has no price finding.
3. Choose a Shopify product CSV, select the import mode and click **Check CSV**. Line numbers refer to the start of the record in the original file, including records with quoted line breaks.

## What it checks

- CSV quoting, field counts and UTF-8 encoding.
- The `Title` header and the handle needed for updates.
- Exact, non-empty SKU repeats within the file. SKUs are compared after trimming spaces and remain case-sensitive.
- Blank or unusual prices when the file includes a price column. A blank price can become `0.00`. Rows that only add images are skipped for SKU and price checks.

The checker accepts both current headers such as `URL handle`, `SKU` and `Price` and older names such as `Handle`, `Variant SKU` and `Variant Price`. It reports common issues in the selected file. Compatibility with a particular store, variant dependencies, inventory and image URLs are outside the checks. For import requirements, see the [Shopify product CSV documentation](https://help.shopify.com/en/manual/products/import-export/using-csv).

## Contribute

Use a small, invented CSV to reproduce a problem. Include the import mode, the expected result and what the checker displayed. Contributions to the checks, sample files, documentation and accessibility are welcome.

## License

MIT. See [LICENSE](LICENSE).
