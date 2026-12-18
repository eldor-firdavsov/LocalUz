<div align="center">

# 📍 LocalUz

**Find your people in Uzbekistan.** Join a sunrise hike in Chimgan, cook plov in a local's kitchen, or take a golden-hour photo walk around Registan.

<a href="https://local-uz.vercel.app/"><img src="https://img.shields.io/badge/Live_demo-2E6B4F?style=for-the-badge&logo=vercel&logoColor=white" alt="Live demo" /></a>

<img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
<img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
<img src="https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
<img src="https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white" alt="Leaflet" />
<img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />

</div>

<table>
<tr>
<td width="38%"><img src="docs/feed-mobile.png" alt="LocalUz activity feed on mobile" /></td>
<td valign="top">

## ✨ What it does

LocalUz is a mobile-first social app where locals host small, real-life activities and travellers or neighbours join them.

- **Activity feed**: hiking, food, city walks, photography and more, filtered by category
- **Masterclasses**: a separate tab for hosted workshops
- **Map view**: see where every activity happens on an interactive map
- **Activity details and booking**: host profile, free or paid, spots left, then a booking confirmation
- **Chat**: message hosts and other members in real time
- **Post your own activity** and manage your profile
- Sign up and log in with Supabase Auth

</td>
</tr>
</table>

## 🧱 Tech stack

React · Vite · React Router · Tailwind CSS · Leaflet / React-Leaflet · Supabase (Auth, Postgres, Realtime) · Lucide icons

## 🚀 Run it locally

```bash
git clone https://github.com/eldor-firdavsov/LocalUz.git
cd LocalUz
npm install
npm run dev
```

Create a `.env` file with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Sample activities are in [`src/data.js`](src/data.js), so the feed works even before you add your own data.
