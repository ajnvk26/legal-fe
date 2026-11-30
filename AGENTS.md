# Frontend conventions

## Tables

- Use the shared TanStack Table component in `src/components/DataTable.tsx` for tables across modules.
- Use 14px for table body text and primary cell labels.
- Use 12px for column headers, secondary text such as project codes, and badges.
- Keep these font sizes consistent for future tables unless the user requests a change.
- Use the shared badge palette in `src/styles/badges.css` with solid backgrounds and readable text.
- For project status badges, use yellow for Berjalan and green for Selesai.
- Contract document statuses are On Review (yellow) and Final (green).
- Render contract type/category values using `src/components/ContractTypeBadge.tsx` in all menus, tables, and detail pages. The shared colors are Pengadaan (blue), Sewa (purple), and NDA (cyan), with neutral styling for unmapped categories. Add future category colors to this shared mapping.

## Dates and times

- Format displayed timestamps with `src/lib/date-time.ts` using the browser user's timezone. API timestamps use ISO 8601 UTC with an explicit Z suffix.
- Use structured chat activity metadata to render upload/deletion timestamps in the user's timezone, including notification previews.
- Keep calendar-only dates such as contract start/end dates as calendar dates.
- Style all select controls consistently through the shared form styling: white background, visible border, 10px 12px padding, 14px DM Sans text, and readable dark text.
