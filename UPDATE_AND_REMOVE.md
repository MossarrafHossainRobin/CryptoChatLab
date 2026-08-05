# Update and removal instructions

1. Remove your old `app/learn` and copy this package's `app/learn`.
2. In `components/Navbar/TopNavbar.jsx`, replace every `/algorithm/...` route with `/learn/...`.
3. Change search fallback from `/algorithm?search=` to `/learn?search=`.
4. Keep only one Side Navbar item: `{ label: "Learn", href: "/learn" }`. Remove Algorithms and Algorithm lessons menu items.
5. After testing, remove `app/algorithm`.
6. Remove old folders only if no imports remain: `components/algorithm`, `components/Algorithm`, `components/learn`, `components/Learn`, `lib/algorithms`.
7. Check before deletion: `grep -R "components/algorithm\|components/Algorithm\|components/learn\|components/Learn\|lib/algorithms" app components lib -n`.
8. Run: `rm -rf .next && npm run build && npm run dev`.
