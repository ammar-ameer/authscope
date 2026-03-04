# AuthScope 🔐

> A deep dive comparison of authentication strategies implemented in
> both Node.js and Golang — same functionality, different languages.

## What is this?

Most developers just pick JWT and move on. This project asks: 
**what if we actually compared all the options?**

AuthScope implements 4 authentication strategies side by side in 
Node.js and Golang, then compares them across security, performance, 
complexity and use cases.

## Authentication Strategies Covered

| Strategy | Node.js | Golang | Status |
|----------|---------|--------|--------|
| JWT (JSON Web Tokens) | ✅ | ✅ | 🚧 In Progress |
| Session-based Auth | ✅ | ✅ | 📋 Planned |
| OAuth2 | ✅ | ✅ | 📋 Planned |
| API Keys | ✅ | ✅ | 📋 Planned |

## Project Structure
```
authscope/
├── node/                  # Node.js implementations
│   ├── jwt/
│   ├── session/
│   ├── oauth2/
│   └── api-keys/
├── golang/                # Golang implementations
│   ├── jwt/
│   ├── session/
│   ├── oauth2/
│   └── api-keys/
├── benchmarks/            # Performance comparison results
└── docs/                  # Detailed analysis & findings
```

## Comparison Criteria

Each strategy is evaluated on:
- 🔒 Security implications
- ⚡ Performance benchmarks
- 🧩 Implementation complexity
- 📦 Dependencies required
- ✅ Best use cases
- ❌ When NOT to use it

## Tech Stack

- **Node.js:** Express.js, TypeScript
- **Golang:** Gin framework
- **Database:** PostgreSQL, Redis (for sessions)
- **Testing:** Jest (Node), Go testing package

## Getting Started
```bash
# Clone the repo
git clone https://github.com/ammar-ameer/authscope.git
cd authscope

# Node.js - JWT example
cd node/jwt
npm install
cp .env.example .env
npm run dev

# Golang - JWT example
cd golang/jwt
go mod tidy
go run main.go
```

## Author

**Ammar Ameer** — Senior Backend Engineer
- Fiverr: [fiverr.com/amr2564](https://fiverr.com/amr2564)
- GitHub: [@ammar-ameer](https://github.com/ammar-ameer)

## License

MIT
