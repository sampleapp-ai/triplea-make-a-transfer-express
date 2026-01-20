from flask import Flask, request, jsonify
import requests

app = Flask(__name__)

BASE_URL = "https://api.uat.triple-a.io/api/fiat-payout/v1"
API_TOKEN = "triplea_api_token"  # replace
HEADERS = {"Accept": "application/json", "Authorization": f"Bearer {API_TOKEN}"}


# -----------------------------
# 1) Get supported banks / wallets
# -----------------------------
@app.route("/banks", methods=["GET"])
def get_banks():
    banks = requests.get(
        f"{BASE_URL}/banks",
        headers=HEADERS,
        params={"page": 1, "per_page": 1000},
    ).json()
    return jsonify(banks)


# -----------------------------
# 2) Create sender (individual)
# -----------------------------
@app.route("/sender", methods=["POST"])
def create_sender():
    sender_payload = request.json or {
        "external_id": "sender_external_id_001",
        "gender": "female",
        "last_name": "Zhang",
        "first_name": "James",
        "email": "jamse.zhang@example.com",
        "country_code": "USA",
        "province_state": "New York",
        "city": "New York City",
        "address": "1 Falcon Ave, California",
        "zip_code": "12345",
        "date_of_birth": "2019-08-24",
        "mobile_number": "+198766234",
        "identification_type": "RESIDENT_CARD",
        "identification_number": "S98765433X",
        "identification_issuer": "string",
        "identification_issue_date": "2022-01-01",
        "identification_expiry_date": "2022-09-01",
        "nationality": "SGP",
        "occupation": "FREELANCER",
        "remarks": "string",
        "role": "sender",
    }
    resp = requests.post(
        f"{BASE_URL}/individuals",
        headers={**HEADERS, "Content-Type": "application/json"},
        json=sender_payload,
    )
    resp.raise_for_status()
    return jsonify(resp.json())


# -----------------------------
# 3) Upload KYC doc (optional / conditional)
# -----------------------------
@app.route("/documents", methods=["POST"])
def upload_document():
    owner_id = request.form.get("owner_id")
    transfer_id = request.form.get("transfer_id", "")
    external_id = request.form.get("external_id", "kyc_external_id_001")
    category = request.form.get("category", "identity_verification")
    document_type = request.form.get("document_type", "passport")

    doc_data = {
        "external_id": external_id,
        "owner_id": owner_id,
        "transfer_id": transfer_id,
        "category": category,
        "document_type": document_type,
    }

    file = request.files.get("file")
    if not file:
        return jsonify({"error": "file is required"}), 400

    resp = requests.post(
        f"{BASE_URL}/documents",
        headers=HEADERS,
        data=doc_data,
        files={"file": (file.filename, file.stream, file.content_type)},
    )
    resp.raise_for_status()
    return jsonify(resp.json())


# -----------------------------
# 4) Create recipient (if different from sender)
# -----------------------------
@app.route("/recipient", methods=["POST"])
def create_recipient():
    recipient_payload = request.json or {
        "external_id": "recipient_external_id_001",
        "gender": "female",
        "last_name": "Zhang",
        "first_name": "James",
        "email": "jamse.zhang@example.com",
        "country_code": "USA",
        "province_state": "New York",
        "city": "New York City",
        "address": "1 Falcon Ave, California",
        "zip_code": "12345",
        "date_of_birth": "2019-08-24",
        "mobile_number": "+198766234",
        "identification_type": "RESIDENT_CARD",
        "identification_number": "S98765433X",
        "identification_issuer": "string",
        "identification_issue_date": "2022-01-01",
        "identification_expiry_date": "2022-09-01",
        "nationality": "SGP",
        "occupation": "FREELANCER",
        "remarks": "string",
        "role": "recipient",
    }
    resp = requests.post(
        f"{BASE_URL}/individuals",
        headers={**HEADERS, "Content-Type": "application/json"},
        json=recipient_payload,
    )
    resp.raise_for_status()
    return jsonify(resp.json())


# -----------------------------
# 5) Add destination account
# -----------------------------
@app.route("/destination-accounts", methods=["POST"])
def create_destination_account():
    payload = request.json
    if not payload:
        return jsonify({"error": "JSON payload required"}), 400

    resp = requests.post(
        f"{BASE_URL}/destination-accounts",
        headers={**HEADERS, "Content-Type": "application/json"},
        json=payload,
    )
    resp.raise_for_status()
    return jsonify(resp.json())


# -----------------------------
# 6) Prepare transfer (quotation)
# -----------------------------
@app.route("/transfers", methods=["POST"])
def create_transfer():
    payload = request.json
    if not payload:
        return jsonify({"error": "JSON payload required"}), 400

    resp = requests.post(
        f"{BASE_URL}/transfers",
        headers={**HEADERS, "Content-Type": "application/json"},
        json=payload,
    )
    resp.raise_for_status()
    return jsonify(resp.json())


# -----------------------------
# 7) Confirm transfer
# -----------------------------
@app.route("/transfers/<transfer_id>/confirm", methods=["POST"])
def confirm_transfer(transfer_id):
    confirm_payload = request.json or {
        "payment_method": "crypto_page",
        "success_url": "string",
        "cancel_url": "string",
        "amount_to_pay": 100,
        "cryptocurrency": "BTC",
        "card_id": "66f6e46c-f6a1-4af8-a1bd-49666bc01304",
    }
    resp = requests.post(
        f"{BASE_URL}/transfers/{transfer_id}/confirm",
        headers={**HEADERS, "Content-Type": "application/json"},
        json=confirm_payload,
    )
    resp.raise_for_status()
    return jsonify(resp.json())


# -----------------------------
# Get transfer status (poll)
# -----------------------------
@app.route("/transfers/<transfer_id>", methods=["GET"])
def get_transfer_status(transfer_id):
    resp = requests.get(
        f"{BASE_URL}/transfers/{transfer_id}",
        headers=HEADERS,
    )
    resp.raise_for_status()
    return jsonify(resp.json())


if __name__ == "__main__":
    app.run(debug=True, port=5000)
