# JobAtlas

![JobAtlas](https://via.placeholder.com/800x200.png?text=JobAtlas+-+Tech+Job+Search+Engine)

JobAtlas is a modern, full-stack tech job search engine. It automatically aggregates, cleans, and indexes remote developer roles from leading job boards (including RemoteOK and Arbeitnow) into a searchable MongoDB database, exposed via a fast FastAPI backend and beautifully presented with a React + Tailwind CSS client.

## 🚀 Features

- **Automated Job Scraping & Cleaning**: Python pipelines regularly scrape remote job boards, clean up HTML heavily, normalize tags, deal with missing salary data efficiently, and eliminate duplicates.
- **FastAPI Backend**: A robust, asynchronous REST API serving paginated job listings. Includes a realtime `/sync` endpoint for on-demand job updates.
- **Advanced Filtering**: Filter roles by tech stack (Backend, Frontend, DevOps, etc.), company name, location, and sort by latest/oldest.
- **Modern React Frontend**: A beautiful, minimal SaaS-style landing page and job exploration UI built using React, Vite, and Tailwind CSS.
- **MongoDB Atlas**: Highly reliable data layer with text indexes spanning multiple fields for fast document searching.

## 🏗 Architecture

```text
+-------------------+       +--------------------+       +-------------------+
|   Job Boards      |       | Python Pipeline    |       | MongoDB Atlas     |
| (RemoteOK, etc.)  +-------> Scraper -> Cleaner +-------> text indexed      |
+-------------------+       +--------------------+       +---------+---------+
                                                                   |
+-------------------+       +--------------------+                 |
| React Frontend    |       | FastAPI Backend    |                 |
| Search UI & Cards +<------+ Queries & Filters  +<----------------+
+-------------------+       +--------------------+
```

## 🛠 Tech Stack

- **Backend**: Python 3, FastAPI, Uvicorn, Requests, PyMongo, Pandas.
- **Database**: MongoDB Atlas.
- **Frontend**: React 19, Vite, Tailwind CSS 4, Axios, React Router Dom.

## 💻 Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/sarjeetshekhawat/JobAtlas.git
cd JobAtlas
```

### 2. Backend Setup

Ensure you have Python 3.10+ installed.

```bash
# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`

# Install dependencies
pip install -r requirements.txt

# Setup Environment Variables
# Create a .env file in the root directory and add your MongoDB connection string
echo "MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority" > .env
```

Start the FastAPI server:

```bash
uvicorn api:app --reload
```

The API will be available at `http://127.0.0.1:8000`. You can view interactive API documentation at `http://127.0.0.1:8000/docs`.

**(Optional) Populate the database**
To run the scraper and populate the database immediately, run:
```bash
python main.py
```

### 3. Frontend Setup

Open a new terminal session.

```bash
cd frontend

# Install Node modules
npm install

# Start the Vite development server
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## 📜 API Endpoints

- `GET /`: Health check.
- `GET /jobs`: Retrieve job listings with support for `role`, `location`, `company`, `sort` (latest/oldest), `page`, and `limit` parameters.
- `GET /roles`: Get a list of supported tech roles for filtering.
- `POST /sync`: Trigger a fast, on-demand synchronization of the latest job postings.

## 🔮 Future Improvements

- Integrate more jobboard APIs (e.g., GitHub Jobs, StackOverflow Jobs data if available).
- Introduce User Authentication to save and track applied jobs.
- AI-driven cover letter generation utilizing OpenAI API.
- Email alerts for new jobs matching user criteria.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
