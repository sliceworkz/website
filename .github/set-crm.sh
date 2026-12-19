#!/usr/bin/env bash
# Puts the real CRM into the pages, in place of the placeholders git holds. Only for the Pages deploy (workflows/pages.yml),
# on its own checkout: never commit the result. The local preview replaces them as it serves a page (docker-compose.yml).
# usage: CRM_URL=https://crm.example.com CRM_WEBSITE_ID=<uuid> bash .github/set-crm.sh
set -euo pipefail

url_placeholder='https://crm.invalid'
id_placeholder='00000000-0000-0000-0000-000000000000'

[[ "${CRM_URL:-}" =~ ^https://[A-Za-z0-9.:-]+$ && "$CRM_URL" != "$url_placeholder" ]] ||
  { echo "::error::The variable CRM_URL must be the CRM's https address, without a path or trailing slash."; exit 1; }
[[ "${CRM_WEBSITE_ID:-}" =~ ^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$ && "$CRM_WEBSITE_ID" != "$id_placeholder" ]] ||
  { echo "::error::The variable CRM_WEBSITE_ID must be the id the CRM gave this website."; exit 1; }

pages=()
while IFS= read -r page; do pages+=("$page"); done < <(find . -name '*.html' -not -path './.git/*' -not -path './_site/*')

# A page that names a CRM itself: another environment's would go live.
if grep -nE 'src="[^"]*/embed/v[0-9]+/' "${pages[@]}" | grep -vF "src=\"$url_placeholder/embed/"; then
  echo "::error::The CRM scripts above must use the placeholder $url_placeholder."; exit 1
fi
if grep -nE 'data-website-id="' "${pages[@]}" | grep -vF "data-website-id=\"$id_placeholder\""; then
  echo "::error::The CRM scripts above must use the placeholder website id $id_placeholder."; exit 1
fi

for page in "${pages[@]}"; do
  sed "s|src=\"$url_placeholder/embed/|src=\"$CRM_URL/embed/|g; s|data-website-id=\"$id_placeholder\"|data-website-id=\"$CRM_WEBSITE_ID\"|g" "$page" > "$page.new"
  cat "$page.new" > "$page"
  rm "$page.new"
done

if grep -nF -e "$url_placeholder" -e "$id_placeholder" "${pages[@]}"; then
  echo "::error::A CRM placeholder is left on the pages above."; exit 1
fi
# nosemgrep: useless-cat -- one count over every page together, where grep -c would count per page
echo "CRM $CRM_URL, website $CRM_WEBSITE_ID: $(cat "${pages[@]}" | grep -cF "src=\"$CRM_URL/embed/") script(s)"
