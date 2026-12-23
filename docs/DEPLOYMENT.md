# Vercel par live karna
1. vercel.com par **Add New > Project** kholein aur `car-dealership-ember-row` repo **Import** karein.
2. Koi setting na badlein (Framework: Next.js). **Environment Variables** mein yeh daalein:

| Naam | Kya daalna hai | Zaroori? |
| --- | --- | --- |
| `ADMIN_PASSWORD` | `/admin` ka password, apni pasand ka lamba password | Admin ke liye |
| `SESSION_SECRET` | 32 ya zyada random characters | Admin ke liye |
| `DATABASE_URL` | PostgreSQL (jaise Neon) ka connection address | Data mehfooz rakhne ke liye |

3. **Deploy** dabayein.

**`DATABASE_URL` ke baghair** site demo ke taur par chalti hai: sab pages khulte hain, lekin nayi bookings, holds aur admin ki tabdeeliyan server restart par mit jati hain, aur kabhi kabhi naya booking page na mile. Asli istemal ke liye database lagayein.

**Database lagana:** Vercel project mein **Storage** se Neon banayein aur project se connect karein, phir **Redeploy** karein. Tables aur shuru ki cars pehli visit par khud ban jate hain.

Environment Variables badalne ke baad hamesha **Redeploy** karein.
