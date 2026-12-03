# SAFE HER Platform

SAFE HER is a React frontend demonstration of a women and youth safety and empowerment platform. It includes a public landing page and a local dashboard for trusted contacts, safety check-ins, reports, location preferences, notifications, and simulated emergency alerts.

## Run locally

```sh
npm install
npm run dev
```

Validate the project with:

```sh
npm run build
npm run lint -- src/App.jsx
```

## Demo and privacy notes

- This frontend does not connect to a backend or send emergency alerts, notifications, or location data.
- Use fictional information only. Browser storage is not secure.
- Profile details, contacts, check-ins, reports, simulated alert history, and notifications are kept in the current browser session. Theme and language preferences use local storage.
- Location coordinates are held in page memory only and are not saved or transmitted.
- Amharic translations cover key areas but are not yet complete throughout the interface.
