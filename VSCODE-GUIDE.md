# Ember Row ko VS Code mein kaise chalayein

**Chahiye:** VS Code, Node.js 22.9 ya naya (`node -v` se check karein), aur internet.

1. `emberrow.zip` par right click, phir **Extract All**.
2. VS Code mein **File > Open Folder**. Woh `emberrow` folder kholein jis ke andar `package.json` ho.
3. **Terminal > New Terminal**. Chhote arrow se **Command Prompt** chunein.
4. Pehli dafa: `npm install`
5. Phir: `npm run dev`
6. Browser mein http://localhost:3000 kholein. Admin password terminal mein aur `.env.local` file mein hota hai.

**Recording ya client ko dikhane ke liye** (asli speed): `npm run build`, phir `npm start`. Rokne ke liye **Ctrl + C**.

## Kya kya check karein
- [ ] Home khulte hi headlights khud jalni chahiyein. Ahista scroll karein, car aap ki taraf aayegi
- [ ] Neeche red section mein scroll karne se car ka cover hatega aur numbers barhenge
- [ ] "On the floor today" mein cars ko mouse se kheenchein
- [ ] 3D car ko pakar kar ghumayein, rang badlein, **Open the doors** dabayein
- [ ] **Cars** mein do cars par Compare lagayein
- [ ] Kisi car par **Book a test drive**, din aur waqt chunein, booking karein
- [ ] http://localhost:3000/admin par booking dekhein, price badlein, "Sold" lagayein

## Kya kahan badalna hai
| Cheez | File |
| --- | --- |
| Cars, unki details aur photos | `src/lib/cars.ts` |
| Price, miles, sold | `/admin` page se |
| Showroom ke hours aur time zone | `src/lib/slots.ts` |
| Interest rate | `src/lib/money.ts` |
| Rang | `src/app/globals.css` mein sab se upar |
| 3D car ke rang | `src/components/Studio.tsx` mein `PAINTS` |

## Masla aaye to
| Masla | Hal |
| --- | --- |
| `Could not read package.json` | Ghalat folder khula hai, step 2 dekhein |
| `running scripts is disabled` | Terminal mein Command Prompt chunein |
| `Port 3000 is in use` | `npm run dev -- -p 3001` |
| 3D car ki jagah message aaye | Chrome mein Settings > System > "Use graphics acceleration" on karein |
| Photos nahi aa rahin | Internet check karein, aur https://images.pexels.com khol kar dekhein |
| Test bookings mitani hain | Website rokein, `.data` folder delete karein, phir chalayein |
