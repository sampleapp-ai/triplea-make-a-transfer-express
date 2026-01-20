const express = require("express");

const app = express();
app.use(express.json());

const BASE_URL = "https://api.uat.triple-a.io/api/fiat-payout/v1";
const API_TOKEN = "triplea_api_token"; // replace

// -----------------------------
// 1) Get supported banks / wallets
// -----------------------------
app.get("/banks", async (req, res) => {
  try {
    const response = await fetch(`${BASE_URL}/banks?page=1&per_page=1000`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${API_TOKEN}`,
      },
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -----------------------------
// 2) Create sender (individual)
// -----------------------------
app.post("/sender", async (req, res) => {
  const senderPayload = req.body || {
    external_id: "sender_external_id_001",
    gender: "female",
    last_name: "Zhang",
    first_name: "James",
    email: "jamse.zhang@example.com",
    country_code: "USA",
    province_state: "New York",
    city: "New York City",
    address: "1 Falcon Ave, California",
    zip_code: "12345",
    date_of_birth: "2019-08-24",
    mobile_number: "+198766234",
    identification_type: "RESIDENT_CARD",
    identification_number: "S98765433X",
    identification_issuer: "string",
    identification_issue_date: "2022-01-01",
    identification_expiry_date: "2022-09-01",
    nationality: "SGP",
    occupation: "FREELANCER",
    remarks: "string",
    role: "sender",
  };

  try {
    const response = await fetch(`${BASE_URL}/individuals`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${API_TOKEN}`,
      },
      body: JSON.stringify(senderPayload),
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -----------------------------
// 3) Upload KYC doc (optional / conditional)
// -----------------------------
app.post("/documents", async (req, res) => {
  const { owner_id, transfer_id = "", external_id = "kyc_external_id_001", category = "identity_verification", document_type = "passport" } = req.body;

  if (!req.body.file) {
    return res.status(400).json({ error: "file is required" });
  }

  const formData = new FormData();
  formData.append("external_id", external_id);
  formData.append("owner_id", owner_id);
  formData.append("transfer_id", transfer_id);
  formData.append("category", category);
  formData.append("document_type", document_type);
  formData.append("file", req.body.file);

  try {
    const response = await fetch(`${BASE_URL}/documents`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${API_TOKEN}`,
      },
      body: formData,
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -----------------------------
// 4) Create recipient (if different from sender)
// -----------------------------
app.post("/recipient", async (req, res) => {
  const recipientPayload = req.body || {
    external_id: "recipient_external_id_001",
    gender: "female",
    last_name: "Zhang",
    first_name: "James",
    email: "jamse.zhang@example.com",
    country_code: "USA",
    province_state: "New York",
    city: "New York City",
    address: "1 Falcon Ave, California",
    zip_code: "12345",
    date_of_birth: "2019-08-24",
    mobile_number: "+198766234",
    identification_type: "RESIDENT_CARD",
    identification_number: "S98765433X",
    identification_issuer: "string",
    identification_issue_date: "2022-01-01",
    identification_expiry_date: "2022-09-01",
    nationality: "SGP",
    occupation: "FREELANCER",
    remarks: "string",
    role: "recipient",
  };

  try {
    const response = await fetch(`${BASE_URL}/individuals`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${API_TOKEN}`,
      },
      body: JSON.stringify(recipientPayload),
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -----------------------------
// 5) Add destination account
// -----------------------------
app.post("/destination-accounts", async (req, res) => {
  const payload = req.body;
  if (!payload || Object.keys(payload).length === 0) {
    return res.status(400).json({ error: "JSON payload required" });
  }

  try {
    const response = await fetch(`${BASE_URL}/destination-accounts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${API_TOKEN}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -----------------------------
// 6) Prepare transfer (quotation)
// -----------------------------
app.post("/transfers", async (req, res) => {
  const payload = req.body;
  if (!payload || Object.keys(payload).length === 0) {
    return res.status(400).json({ error: "JSON payload required" });
  }

  try {
    const response = await fetch(`${BASE_URL}/transfers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${API_TOKEN}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -----------------------------
// 7) Confirm transfer
// -----------------------------
app.post("/transfers/:transfer_id/confirm", async (req, res) => {
  const { transfer_id } = req.params;
  const confirmPayload = req.body || {
    payment_method: "crypto_page",
    success_url: "string",
    cancel_url: "string",
    amount_to_pay: 100,
    cryptocurrency: "BTC",
    card_id: "66f6e46c-f6a1-4af8-a1bd-49666bc01304",
  };

  try {
    const response = await fetch(`${BASE_URL}/transfers/${transfer_id}/confirm`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${API_TOKEN}`,
      },
      body: JSON.stringify(confirmPayload),
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -----------------------------
// Get transfer status (poll)
// -----------------------------
app.get("/transfers/:transfer_id", async (req, res) => {
  const { transfer_id } = req.params;

  try {
    const response = await fetch(`${BASE_URL}/transfers/${transfer_id}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${API_TOKEN}`,
      },
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
