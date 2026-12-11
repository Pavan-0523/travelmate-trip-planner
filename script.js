const STORAGE_KEY = "travelmate_trips_v1";

const destinations = [
  {
    name: "Bali",
    country: "Indonesia",
    category: "Beach",
    description: "Tropical beaches, green rice terraces and peaceful temples.",
    price: "From ₹35,000",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85"
  },
  {
    name: "Manali",
    country: "Himachal Pradesh, India",
    category: "Mountains",
    description: "Snow-capped peaks, pine forests and mountain adventures.",
    price: "From ₹8,000",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85"
  },
  {
    name: "Paris",
    country: "France",
    category: "City",
    description: "Art, architecture, charming streets and unforgettable cafés.",
    price: "From ₹75,000",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=85"
  },
  {
    name: "Coorg",
    country: "Karnataka, India",
    category: "Nature",
    description: "Coffee estates, misty hills and beautiful waterfalls.",
    price: "From ₹5,000",
    image: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=900&q=85"
  },
  {
    name: "Jaipur",
    country: "Rajasthan, India",
    category: "City",
    description: "Royal palaces, colorful markets and rich heritage.",
    price: "From ₹7,000",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85"
  },
  {
    name: "Maldives",
    country: "Maldives",
    category: "Beach",
    description: "Turquoise water, overwater villas and island sunsets.",
    price: "From ₹55,000",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=85"
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    category: "Mountains",
    description: "Alpine villages, scenic railways and dramatic peaks.",
    price: "From ₹95,000",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=85"
  },
  {
    name: "Munnar",
    country: "Kerala, India",
    category: "Nature",
    description: "Rolling tea gardens, cool air and winding green roads.",
    price: "From ₹6,000",
    image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=85"
  },
  {
    name: "Singapore",
    country: "Singapore",
    category: "City",
    description: "A vibrant city with gardens, food and modern attractions.",
    price: "From ₹40,000",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=85"
  }
];

let trips = loadTrips();
let selectedCategory = "All";
let activeItineraryTripId = null;
let toastTimer;

const $ = (selector) => document.querySelector(selector);

const $$ = (selector) => [
  ...document.querySelectorAll(selector)
];

// LOAD TRIPS FROM LOCAL STORAGE

function loadTrips() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

// SAVE TRIPS

function saveTrips() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  updateTripCount();
}

// PREVENT HTML INJECTION

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

// FORMAT CURRENCY

function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

// FORMAT DATE

function formatDate(value) {
  if (!value) return "";

  return new Date(value + "T00:00:00")
    .toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
}

// SHOW MESSAGE

function showToast(message) {
  const toast = $("#toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// UPDATE TRIP COUNT

function updateTripCount() {
  $("#navTripCount").textContent = trips.length;
}

// CREATE DESTINATION CARD

function destinationCard(place) {
  return `
    <article class="destination-card"
      data-place="${escapeHTML(place.name)}">

      <div class="destination-image"
        style="background-image:url('${place.image}')">

        <span class="destination-tag">
          ${escapeHTML(place.category)}
        </span>

        <button class="save-place"
          type="button"
          aria-label="Plan a trip to ${escapeHTML(place.name)}"
          data-plan="${escapeHTML(place.name)}">
          ＋
        </button>
      </div>

      <div class="destination-info">

        <span class="destination-location">
          ${escapeHTML(place.country)}
        </span>

        <h3>${escapeHTML(place.name)}</h3>

        <p>${escapeHTML(place.description)}</p>

        <div class="destination-bottom">
          <span>${escapeHTML(place.price)}</span>

          <button type="button"
            data-plan="${escapeHTML(place.name)}">
            Plan this trip →
          </button>
        </div>

      </div>
    </article>
  `;
}

// DISPLAY DESTINATIONS

function renderDestinations() {
  $("#homeDestinations").innerHTML =
    destinations.slice(0, 3).map(destinationCard).join("");

  $("#allDestinations").innerHTML =
    destinations.filter(place => {

      const query = $("#destinationSearch")
        .value.trim().toLowerCase();

      const matchesQuery =
        `${place.name} ${place.country} ${place.category}`
          .toLowerCase()
          .includes(query);

      return matchesQuery &&
        (selectedCategory === "All" ||
          place.category === selectedCategory);

    }).map(destinationCard).join("");

  $("#noDestinations").classList.toggle(
    "hidden",
    $("#allDestinations").children.length > 0
  );

  $("#destinationOptions").innerHTML =
    destinations.map(place => `
      <option value="${escapeHTML(place.name)}"></option>
    `).join("");
}

// NAVIGATION

function navigate(page) {
  const validPages = [
    "home",
    "explore",
    "plan",
    "itinerary",
    "my-trips"
  ];

  if (!validPages.includes(page)) {
    page = "home";
  }

  $$(".page-section").forEach(section => {
    section.classList.toggle(
      "active",
      section.dataset.section === page
    );
  });

  $$(".nav-link").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === page
    );
  });

  $("#mainNav").classList.remove("open");

  $("#menuToggle").setAttribute(
    "aria-expanded",
    "false"
  );

  if (page === "my-trips") {
    renderMyTrips();
  }

  if (page === "itinerary") {
    renderItinerary();
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// HANDLE PAGE URL

function handleRoute() {
  navigate(location.hash.replace("#", "") || "home");
}

// SET MINIMUM DATE

function setMinDate() {
  const today = new Date();

  const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10);

  $("#startDate").min = localToday;
  $("#endDate").min = localToday;
}

// OPEN PLANNER

function openPlanner(destination = "") {
  navigate("plan");

  if (destination) {
    $("#tripDestination").value = destination;
  }

  setTimeout(() => {
    $("#tripName").focus({
      preventScroll: true
    });
  }, 250);
}

// CREATE A NEW TRIP

function createTrip(event) {
  event.preventDefault();

  const name = $("#tripName").value.trim();
  const destination = $("#tripDestination").value.trim();
  const startDate = $("#startDate").value;
  const endDate = $("#endDate").value;
  const budget = Number($("#tripBudget").value);

  if (
    !name ||
    !destination ||
    !startDate ||
    !endDate ||
    !budget
  ) {
    return;
  }

  if (new Date(endDate) < new Date(startDate)) {
    showToast("End date must be on or after the start date.");
    $("#endDate").focus();
    return;
  }

  const trip = {
    id: (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : String(Date.now()),

    name,
    destination,
    startDate,
    endDate,
    travellers: Number($("#travellers").value),
    style: $("#travelStyle").value,
    budget,
    activities: {}
  };

  trips.unshift(trip);

  saveTrips();

  $("#tripForm").reset();

  setMinDate();

  $("#modalMessage").textContent =
    `${trip.name} in ${trip.destination} has been saved to My Trips.`;

  $("#tripModal").classList.remove("hidden");

  activeItineraryTripId = trip.id;
}

// DISPLAY MY TRIPS

function renderMyTrips() {
  const totalPeople = trips.reduce(
    (sum, trip) => sum + trip.travellers,
    0
  );

  const totalBudget = trips.reduce(
    (sum, trip) => sum + trip.budget,
    0
  );

  $("#summaryTrips").textContent = trips.length;
  $("#summaryPeople").textContent = totalPeople;
  $("#summaryBudget").textContent = formatMoney(totalBudget);

  $("#emptyTrips").classList.toggle(
    "hidden",
    trips.length > 0
  );

  $("#myTripsGrid").innerHTML = trips.map(trip => `
    <article class="trip-card">

      <div class="trip-card-icon">✈</div>

      <div class="trip-card-info">

        <h3>${escapeHTML(trip.name)}</h3>

        <p>📍 ${escapeHTML(trip.destination)}</p>

        <div class="trip-card-meta">
          <span>
            ◷ ${formatDate(trip.startDate)}
            – ${formatDate(trip.endDate)}
          </span>

          <span>♙ ${trip.travellers} traveller(s)</span>

          <span>${formatMoney(trip.budget)}</span>
        </div>

      </div>

      <div class="trip-card-actions">

        <button type="button"
          data-itinerary="${trip.id}">
          Itinerary
        </button>

        <button type="button"
          class="delete-trip"
          data-delete="${trip.id}">
          Delete
        </button>

      </div>

    </article>
  `).join("");

  updateTripCount();
}

// GET DATES BETWEEN START AND END

function dateRange(start, end) {
  const dates = [];

  let current = new Date(start + "T00:00:00");
  const last = new Date(end + "T00:00:00");

  while (current <= last && dates.length < 31) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

// FORMAT DATE KEY

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

// DISPLAY ITINERARY

function renderItinerary() {
  const select = $("#itineraryTripSelect");

  const previous = activeItineraryTripId || select.value;

  select.innerHTML = trips.length
    ? trips.map(trip => `
        <option value="${trip.id}">
          ${escapeHTML(trip.name)} ·
          ${escapeHTML(trip.destination)}
        </option>
      `).join("")
    : '<option value="">No trips yet</option>';

  if (!trips.length) {
    $("#itineraryContent").innerHTML = `
      <div class="empty-itinerary">
        <span>✧</span>

        <h2>Your next adventure awaits</h2>

        <p>
          Create a trip first, then come back here
          to add activities to each day.
        </p>

        <a class="btn btn-primary" href="#plan">
          Plan a trip →
        </a>
      </div>
    `;

    return;
  }

  const chosen =
    trips.find(trip => trip.id === previous) || trips[0];

  activeItineraryTripId = chosen.id;
  select.value = chosen.id;

  const days = dateRange(
    chosen.startDate,
    chosen.endDate
  );

  const dayHTML = days.map((date, index) => {
    const key = dateKey(date);

    const items = chosen.activities[key] || [];

    return `
      <div class="day-block">

        <div class="day-header">

          <h3>
            Day ${index + 1} ·
            ${date.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "short"
            })}
          </h3>

          <span>
            ${items.length}
            ${items.length === 1 ? "activity" : "activities"}
          </span>

        </div>

        <div class="activity-list">

          ${
            items.map((item, itemIndex) => `
              <div class="activity-item">

                <span class="activity-dot"></span>

                <span>${escapeHTML(item)}</span>

                <button type="button"
                  aria-label="Remove activity"
                  data-remove-activity="${key}"
                  data-index="${itemIndex}">
                  ×
                </button>

              </div>
            `).join("")
            || '<span class="field-hint">No activities added yet.</span>'
          }

        </div>

        <form class="add-activity" data-day="${key}">

          <input type="text"
            maxlength="100"
            placeholder="Add an activity for this day..."
            aria-label="New activity">

          <button type="submit">＋ Add</button>

        </form>

      </div>
    `;
  }).join("");

  $("#itineraryContent").innerHTML = `
    <div class="itinerary-top">

      <div>
        <h2>${escapeHTML(chosen.name)}</h2>

        <p>
          ${escapeHTML(chosen.destination)} ·
          ${formatDate(chosen.startDate)} –
          ${formatDate(chosen.endDate)} ·
          ${chosen.travellers} traveller(s)
        </p>
      </div>

      <div class="itinerary-budget">
        Budget<br>
        ${formatMoney(chosen.budget)}
      </div>

    </div>

    ${dayHTML}
  `;
}

// ADD ACTIVITY

function addActivity(event) {
  const form = event.target.closest(".add-activity");

  if (!form) {
    return;
  }

  event.preventDefault();

  const input = form.querySelector("input");
  const value = input.value.trim();

  if (!value) {
    showToast("Type an activity before adding.");
    return;
  }

  const trip = trips.find(
    item => item.id === activeItineraryTripId
  );

  if (!trip) {
    return;
  }

  const key = form.dataset.day;

  trip.activities[key] = trip.activities[key] || [];

  trip.activities[key].push(value);

  saveTrips();

  renderItinerary();

  showToast("Activity added to your itinerary.");
}

// DELETE ACTIVITY

function deleteActivity(button) {
  const trip = trips.find(
    item => item.id === activeItineraryTripId
  );

  if (!trip) {
    return;
  }

  const key = button.dataset.removeActivity;
  const index = Number(button.dataset.index);

  trip.activities[key].splice(index, 1);

  saveTrips();

  renderItinerary();
}

// DELETE TRIP

function deleteTrip(id) {
  const trip = trips.find(item => item.id === id);

  if (!trip) {
    return;
  }

  if (!confirm(`Delete "${trip.name}"? This cannot be undone.`)) {
    return;
  }

  trips = trips.filter(item => item.id !== id);

  if (activeItineraryTripId === id) {
    activeItineraryTripId = trips[0]?.id || null;
  }

  saveTrips();

  renderMyTrips();

  showToast("Trip deleted.");
}

// HANDLE BUTTON CLICKS

document.addEventListener("click", event => {

  const plannerButton = event.target.closest("[data-plan]");

  if (plannerButton) {
    openPlanner(plannerButton.dataset.plan);
  }

  const itineraryButton =
    event.target.closest("[data-itinerary]");

  if (itineraryButton) {
    activeItineraryTripId =
      itineraryButton.dataset.itinerary;

    location.hash = "#itinerary";
  }

  const deleteButton =
    event.target.closest("[data-delete]");

  if (deleteButton) {
    deleteTrip(deleteButton.dataset.delete);
  }

  const removeButton =
    event.target.closest("[data-remove-activity]");

  if (removeButton) {
    deleteActivity(removeButton);
  }
});

// HANDLE ITINERARY FORM

document.addEventListener("submit", event => {
  if (event.target.matches(".add-activity")) {
    addActivity(event);
  }
});

// FORM SUBMISSION

$("#tripForm").addEventListener(
  "submit",
  createTrip
);

// DESTINATION SEARCH

$("#destinationSearch").addEventListener(
  "input",
  renderDestinations
);

// CATEGORY FILTERS

$("#categoryFilters").addEventListener("click", event => {

  const button = event.target.closest("[data-category]");

  if (!button) {
    return;
  }

  selectedCategory = button.dataset.category;

  $$(".filter-pill").forEach(pill => {
    pill.classList.toggle("active", pill === button);
  });

  renderDestinations();
});

// HOME SEARCH

$("#heroSearchForm").addEventListener("submit", event => {

  event.preventDefault();

  const query = $("#heroDestination").value.trim();

  navigate("explore");

  $("#destinationSearch").value = query;

  selectedCategory = "All";

  $$(".filter-pill").forEach(pill => {
    pill.classList.toggle(
      "active",
      pill.dataset.category === "All"
    );
  });

  renderDestinations();
});

// DATE VALIDATION

$("#startDate").addEventListener("change", () => {

  $("#endDate").min = $("#startDate").value;

  if (
    $("#endDate").value &&
    $("#endDate").value < $("#startDate").value
  ) {
    $("#endDate").value = "";
  }
});

// ITINERARY TRIP SELECTION

$("#itineraryTripSelect").addEventListener(
  "change",
  event => {
    activeItineraryTripId = event.target.value;
    renderItinerary();
  }
);

// MOBILE MENU

$("#menuToggle").addEventListener("click", () => {

  const isOpen = $("#mainNav").classList.toggle("open");

  $("#menuToggle").setAttribute(
    "aria-expanded",
    String(isOpen)
  );
});

// CLOSE MODAL

$("#modalClose").addEventListener("click", () => {
  $("#tripModal").classList.add("hidden");
});

$("#tripModal").addEventListener("click", event => {

  if (event.target.id === "tripModal") {
    $("#tripModal").classList.add("hidden");
  }

});

// MODAL BUTTONS

$("#viewItineraryBtn").addEventListener("click", () => {

  $("#tripModal").classList.add("hidden");

  location.hash = "#itinerary";
});

$("#viewTripsBtn").addEventListener("click", () => {

  $("#tripModal").classList.add("hidden");

  location.hash = "#my-trips";
});

// PAGE NAVIGATION

window.addEventListener("hashchange", handleRoute);

// INITIALIZE APPLICATION

$("#year").textContent = new Date().getFullYear();

setMinDate();

renderDestinations();

updateTripCount();

handleRoute();