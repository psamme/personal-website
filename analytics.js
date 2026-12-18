import posthog from "posthog-js";

// Existing public client configuration for samcevans.com.
const POSTHOG_KEY = "phc_mEM2GLs8pXvQkuwcL9EmUbPQ47UE3aUL99BsdsR9e42t";
const POSTHOG_HOST = "https://us.i.posthog.com";

posthog.init(POSTHOG_KEY, {
  api_host: POSTHOG_HOST,
  capture_pageview: true, // counts visits
  autocapture: true, // auto-tracks every click/button, no extra code
  persistence: "localStorage+cookie",
});

// Self-tagging: visit the site with ?me=1 once on each of your devices to
// mark this browser as internal. It persists, so every future event on this
// device carries internal=true — filter it out in PostHog's "internal users".
const params = new URLSearchParams(window.location.search);
if (params.get("me") === "1") {
  posthog.register({ internal: true }); // super property → on every event
  posthog.setPersonProperties({ internal: true }); // person-level property
}
