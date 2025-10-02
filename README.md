# Kafka + RDS + WebSocket Transaction Processing MVP

A complete end-to-end real-time transaction processing pipeline using Kafka, Amazon RDS (PostgreSQL), schema validation, and WebSocket streaming.

## 🏗️ Architecture

```
[Raw Transactions] → [Kafka Topic] → [Processing Engine] → [Validation] → [Deduplication (RDS)] → [Output Topics + WebSocket]
                                                                                                      ↓
                                                                                               [Real-time Dashboard]
```

### Components

- **Kafka/Redpanda**: Message streaming and queuing
- **Amazon RDS (PostgreSQL)**: Deduplication and persistence
- **FastAPI**: Web framework and WebSocket server
- **Schema Validator**: JSON schema validation and transformation
- **WebSocket Bridge**: Real-time event streaming to clients

## 📋 Features

✅ **Real-time ingestion pipeline**  
✅ **Deduplication via Amazon RDS** (persistent, scalable)  
✅ **Validation + transformation** using configurable schemas  
✅ **Kafka topics** for downstream systems (`processed_txns`, `processed_txns_dlq`)  
✅ **WebSocket endpoint** for frontend visualization  
✅ **Dead Letter Queue** for failed transactions  
✅ **Health checks and monitoring**  
✅ **Configurable field mapping**  
✅ **Test data generator**  

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Python 3.8+
- PostgreSQL (RDS instance or local)

### 1. Clone and Setup

```bash
# Extract the project files
cd kafka_rds_websocket_mvp

# Run setup script
chmod +x setup.sh
./setup.sh
```

### 2. Configure Environment

Update `.env` file with your database credentials:

```env
PG_DSN=postgresql://username:password@your-rds-endpoint.region.rds.amazonaws.com:5432/txn_db
KAFKA_BROKERS=localhost:9092
```

### 3. Setup Database

Run the SQL setup script in your PostgreSQL instance:

```bash
psql -h your-rds-endpoint -U username -d postgres -f setup_database.sql
```

### 4. Start the Pipeline

```bash
# Activate virtual environment
source venv/bin/activate

# Start the processing bridge
python3 kafka_ws_bridge.py
```

### 5. Generate Test Data

In another terminal:

```bash
# Generate sample transactions
python3 producer.py --scenario small_batch

# Or continuous generation
python3 producer.py --continuous --rate 2.0
```

### 6. Monitor Real-time

Visit [http://localhost:8000/demo](http://localhost:8000/demo) to see real-time transaction processing.

## 📁 Project Structure

```
kafka_rds_websocket_mvp/
├── README.md                          # This file
├── requirements.txt                   # Python dependencies
├── docker-compose.yml                 # Kafka/Redpanda setup
├── setup.sh                          # Automated setup script
├── .env.example                       # Environment configuration template
│
├── Core Components/
├── kafka_ws_bridge.py                 # Main FastAPI application
├── process_transactions.py            # Transaction processor & validator
├── dedupe_store.py                    # PostgreSQL deduplication layer
│
├── Configuration/
├── transaction-schema-V2.json         # JSON schema for validation
├── generated_mapping.json             # Field mapping configuration
│
├── Database/
├── setup_database.sql                 # Database initialization script
│
├── Testing & Utilities/
├── producer.py                        # Test data generator
├── test_connections.py                # Connection testing utility
└── setup.sh                          # Automated setup
```

## 🔧 Configuration

### Schema Configuration

Edit `transaction-schema-V2.json` to define your validation rules:

```json
{
  "type": "object",
  "required": ["transaction_id", "amount", "currency"],
  "properties": {
    "transaction_id": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9_-]+$"
    },
    "amount": {
      "type": "number",
      "minimum": 0
    }
  }
}
```

### Field Mapping

Edit `generated_mapping.json` to transform incoming data:

```json
{
  "transaction_id": {
    "source": "transaction_id",
    "required": true
  },
  "amount": {
    "source": "amount",
    "transform": "float",
    "required": true
  }
}
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `KAFKA_BROKERS` | Kafka broker addresses | `localhost:9092` |
| `PG_DSN` | PostgreSQL connection string | Required |
| `INPUT_TOPIC` | Input Kafka topic | `raw_txns` |
| `OUTPUT_TOPIC` | Valid transactions topic | `processed_txns` |
| `DLQ_TOPIC` | Dead letter queue topic | `processed_txns_dlq` |

## 🎯 API Endpoints

### REST API

- `GET /` - Service information and stats
- `GET /health` - Health check endpoint  
- `GET /stats` - Processing statistics
- `POST /stats/reset` - Reset statistics
- `GET /demo` - Real-time monitoring dashboard

### WebSocket

- `WS /ws` - Real-time transaction events

Example WebSocket message:
```json
{
  "type": "processed",
  "timestamp": "2025-10-02T12:34:56.789Z",
  "tx_id": "tx-123456",
  "status": "valid",
  "payload": {
    "transaction_id": "tx-123456",
    "amount": 99.99,
    "currency": "USD"
  }
}
```

## 📊 Monitoring

### Processing Statistics

The system tracks:
- ✅ **Valid transactions processed**
- 🔄 **Duplicate transactions detected**  
- ❌ **Invalid transactions rejected**
- 💥 **Processing errors**

### Database Statistics

- Total processed transactions
- Today's processing count
- Oldest record timestamp

### Health Checks

```bash
# Check service health
curl http://localhost:8000/health

# Get processing stats
curl http://localhost:8000/stats
```

## 🧪 Testing

### Run Connection Tests

```bash
python3 test_connections.py
```

### Generate Test Scenarios

```bash
# Small batch (20 transactions)
python3 producer.py --scenario small_batch

# High error rate testing
python3 producer.py --scenario high_error

# Custom batch
python3 producer.py --count 100 --invalid-ratio 0.2 --duplicate-ratio 0.1
```

### WebSocket Testing

```bash
# Install websocat
# MacOS: brew install websocat
# Ubuntu: apt install websocat

# Connect to WebSocket
websocat ws://localhost:8000/ws
```

## 🐳 Docker Deployment

For production deployment, build a custom Docker image:

```dockerfile
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["python", "kafka_ws_bridge.py"]
```

## ☁️ AWS Deployment

### Amazon MSK (Managed Kafka)

1. Create MSK cluster
2. Update `KAFKA_BROKERS` environment variable
3. Configure VPC security groups

### Amazon RDS

1. Create PostgreSQL instance
2. Run `setup_database.sql` script
3. Update `PG_DSN` environment variable

### Deployment Options

- **ECS Fargate**: Containerized deployment
- **Lambda**: Serverless processing (with some modifications)
- **EC2**: Traditional server deployment

## 🛠️ Development

### Adding Custom Transformations

Edit `process_transactions.py` and add to `_apply_transform()`:

```python
elif transform_type == "custom_transform":
    return your_custom_logic(value)
```

### Adding New Validation Rules

Update `transaction-schema-V2.json` with additional JSON schema rules.

### Custom Event Types

Extend the WebSocket event system by modifying `kafka_ws_bridge.py`.

## 📈 Performance Tuning

### Kafka Settings

- Adjust `max_poll_records` for batch processing
- Configure consumer group settings
- Tune producer batch settings

### Database Optimization

- Index frequently queried columns
- Set up connection pooling
- Regular cleanup of old deduplication records

### Application Settings

```env
MAX_WORKERS=8                    # Thread pool size
KAFKA_MAX_POLL_RECORDS=50       # Batch processing size
DB_POOL_SIZE=20                 # Database connections
```

## 🔍 Troubleshooting

### Common Issues

**Kafka Connection Failed**
```bash
# Check if Kafka is running
docker-compose ps
docker-compose logs redpanda
```

**Database Connection Failed**
```bash
# Test PostgreSQL connection
python3 test_connections.py
```

**High Memory Usage**
- Reduce `MAX_WORKERS`
- Lower `KAFKA_MAX_POLL_RECORDS`
- Implement message size limits

### Logging

Enable debug logging:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## 📝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🤝 Support

For questions or issues:
1. Check the troubleshooting section
2. Review logs with `docker-compose logs -f`
3. Test connections with `python3 test_connections.py`

---

**Built with ❤️ for real-time transaction processing**
