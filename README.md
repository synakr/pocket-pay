# Pocket Pay

Pocket Pay is a prototype **sub-wallet system** where users can create multiple “pockets” linked to their main balance, receive payments via unique QR codes, and withdraw funds back into the main account.  

Built with **Node.js, Express, and SQLite**.

---

## Features
- User account with main balance (default: ₹1000)  
- Create multiple pockets with unique QR codes  
- Receive simulated payments into pockets  
- Withdraw funds from pockets to main balance  

---

## Tech Stack
- Backend: Node.js + Express  
- Database: SQLite (via `sqlite3`)  
- QR Code Generator: `qrcode` npm package  

---

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/pocket-pay.git
   cd pocket-pay
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Run the server:

   ```bash
   node server.js
   ```

4. Server runs at:

   ```
   http://localhost:3000
   ```

---

## API Endpoints

### Create User

```http
POST /user
Body: { "name": "Alice" }
```

Response:

```json
{ "id": 1, "name": "Alice", "main_balance": 1000 }
```

---

### Create Pocket

```http
POST /user/:id/pocket
```

Response includes QR code (base64):

```json
{ "pocket_id": 1, "qr_code": "data:image/png;base64,...", "balance": 0 }
```

---

### Simulate Payment

```http
POST /pocket/:id/pay
Body: { "amount": 50 }
```

Response: Updated pocket balance

---

### Withdraw From Pocket

```http
POST /pocket/:id/withdraw
Body: { "amount": 20 }
```

Response: Updated pocket + user main balance

---

## Example Flow

1. User created → main balance = 1000
2. Create Pocket 1 → QR generated → balance = 0
3. Someone pays ₹10 to Pocket 1 → Pocket 1 balance = 10
4. Withdraw ₹5 from Pocket 1 → Pocket 1 = 5, Main balance = 1005

---

## License

MIT