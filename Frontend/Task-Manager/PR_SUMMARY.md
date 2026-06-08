PR Summary — Login / Auth fixes

Summary
- Fixes for signup/login flow, session persistence, route guards, and a Tailwind CSS utility.

Files changed
- src/pages/Auth/Login.jsx
  - Persisted session via `updateUser(response.data)` and `localStorage.setItem('token', token)`; redirects to admin/user dashboard based on `role`.
- src/pages/Auth/SignUp.jsx
  - Declared `profileImageUrl` before use and accept both `imageURL`/`imageUrl` from upload response to avoid ReferenceError.
- src/routes/PrivateRoute.jsx
  - Route guard now checks both `token` and `user` in `localStorage` and accepts backend `member` role for user routes.
- src/App.jsx
  - Updated protected user routes to `allowedRoles: ["member"]` to match backend role naming.
- src/context/userContext.jsx
  - Fixed relative imports to `../utils/*` and uses `API_PATHS.AUTH.PROFILE` to fetch user profile.
- src/utils/apiPaths.js
  - Added `AUTH.PROFILE: /api/auth/profile`.
- src/index.css
  - Replaced invalid Tailwind class `bg-slate-1000/50` with `bg-slate-900/50`.
- Minor: replaced `mt-[5px]` with `mt-1.25` (Tailwind lint suggestion) in Login/SignUp.

Why these fixes
- The frontend expected a `user` object in localStorage while login only saved `token`/`role`, causing the `PrivateRoute` guard to redirect back to login.
- Backend uses `member` for regular users; the frontend used `user` in role checks.
- `SignUp.jsx` previously assigned to `profileImageUrl` without declaring it, throwing a ReferenceError and aborting signup.
- Invalid Tailwind utilities caused Vite/Tailwind plugin compilation errors.

How to test locally
1. Clean existing session in browser DevTools (Application → Local Storage) — remove `token`, `user`, `role`.
2. Start dev server from project root:

```bash
npm run dev
```

3. Try signing up (with/without profile image) and confirm redirection to `/user/dashboard` or `/admin/dashboard`.
4. Try logging in and confirm redirection and that `localStorage` contains `token` and `user`.

Suggested commit message
- "fix(auth): persist user session, align roles, fix signup image bug, and tailwind utility"

Would you like me to (pick one):
- create a git commit with these changes (if you want, I can run commands), or
- open a short PR description ready to paste into GitHub?