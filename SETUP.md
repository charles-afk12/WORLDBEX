# Setup

## 1. Google Sheet
1. Create a new Google Sheet using a company account.
2. Open Extensions > Apps Script, delete what is there, paste all of Code.gs, save.
3. Choose `setup` in the function menu, click Run, and allow the permissions.
4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
5. Copy the web app URL (it ends in /exec).

## 2. Registration page
1. Open index.html in a text editor and paste the URL into `const SCRIPT_URL = "";`
2. Upload index.html to a web host (for example Netlify or GitHub Pages; check their terms for business use).
3. Make a QR code of the page address.

## 3. Test before the expo
- Submit one entry for each "What are you looking for?" choice and each area. Check the assigned name.
- On the booth tablet: open the page, turn Wi-Fi off, register, turn Wi-Fi on. The entry should appear within about 20 seconds.
- Delete the test rows.

## At the booth
- Open the page while online and do not reload or close it if the signal drops.
- Offline entries wait on that device. Do not use private browsing or clear browser data before they sync.
- If you edit Code.gs later, update it through Deploy > Manage deployments > New version.
- Share the Sheet only with the sales team.
