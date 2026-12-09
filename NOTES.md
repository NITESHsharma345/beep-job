The minimum-experience parser used the largest range number instead of the lowest.
City aliases and duplicate keys ignored only exact case and whitespace.
I changed range parsing to use the minimum number and made text/city matching case-insensitive.
I normalized cities and aliases before deduplicating by company, title, and city.
I added search with newest-first sorting and city/role/fresher filtering.
I added a JSON HTTP endpoint and a mobile-first static frontend.
I added an in-app View job page with job detail HTML and JSON routes.
I changed the frontend to read the static job JSON so it works on Vercel hosting.
I threw away no source behavior except the incorrect last-number experience rule.
