# Product Image Guidelines

## Current seed images
The six images in `public/images/products/` are original AI-generated illustrative food images, 512×512 px. They are designed for local UI/database testing. They are not photographs of a specific seller's goods, verified recipes, containers, or packaging.

## Mapping
- `aam-jhal.jpg` → ACH-001 ঝাল আমের আচার
- `aam-mishti.jpg` → ACH-002 মিষ্টি আমের আচার
- `jolpai-tok-jhal.jpg` → ACH-003 জলপাই টক-ঝাল আচার
- `boroi-mishti-jhal.jpg` → ACH-004 মিষ্টি-ঝাল বরইয়ের আচার
- `amra-tok-jhal.jpg` → ACH-005 আমড়ার টক-ঝাল আচার
- `roshun-masala.jpg` → ACH-006 মশলাদার রসুনের আচার

## Rules for the agent
1. Verify the repository's existing media storage and public URL conventions before seeding image paths.
2. Copy images into the correct existing asset storage; don't assume `/public` is the upload directory.
3. Do not treat generated imagery as the actual product or packaging. Keep products unpublished until real photos are provided.
4. Use descriptive Bengali alt text and preserve aspect ratio.
5. If later given real photos, replace the matching files and keep stable product IDs.
