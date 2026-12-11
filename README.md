<div align="center">

<img src="docs/images/banner.svg" alt="DetectIt - Know if a link is safe before you click it" width="100%"/>

<br/>

<img src="https://img.shields.io/badge/Python-3.12-0085f9?style=for-the-badge&logo=python&logoColor=white&labelColor=0b0d11"/>
<img src="https://img.shields.io/badge/XGBoost-Final%20Model-ff7a1a?style=for-the-badge&labelColor=0b0d11"/>
<img src="https://img.shields.io/badge/scikit--learn-8%20Models-4db2ff?style=for-the-badge&logo=scikitlearn&logoColor=white&labelColor=0b0d11"/>
<img src="https://img.shields.io/badge/FastAPI-API-e8c547?style=for-the-badge&logo=fastapi&logoColor=white&labelColor=0b0d11"/>
<img src="https://img.shields.io/badge/React%20%2B%20Vite-Web%20App-9fdcff?style=for-the-badge&logo=react&logoColor=white&labelColor=0b0d11"/>

<br/>

**Intelligent Web Threat Detection Using Machine Learning**
<br/>
EC5203 Machine Learning Mini Project · Department of Electrical and Information Engineering · University of Ruhuna

[What it does](#-what-it-does) ·
[Results](#-results) ·
[Run it](#-run-it-on-your-computer) ·
[How we built it](#-how-we-built-it) ·
[Project structure](#-project-structure) ·
[Team](#-team)

</div>

---

## 🔵 What It Does

DetectIt checks a web link and tells you if it is a **phishing** site or a **legitimate** one. You paste a link and get a phishing score from 0 to 100, the reasons behind it and what to do next. The link is **never opened**: the model only looks at the text of the URL.

<table>
<tr>
<td width="50%"><img src="docs/images/home.png" alt="DetectIt home page"/></td>
<td width="50%"><img src="docs/images/guide.png" alt="Learn to spot scams page"/></td>
</tr>
<tr>
<td align="center"><b>Scan link</b>: paste any link</td>
<td align="center"><b>Learn to spot scams</b>: how to read a link</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/phishing.png" alt="Phishing result"/></td>
<td width="50%"><img src="docs/images/legit.png" alt="Legitimate result"/></td>
</tr>
<tr>
<td align="center"><code>paypal-account-verify.xyz/login/update</code> → <b>99 · Phishing</b></td>
<td align="center"><code>www.bbc.com/news</code> → <b>1 · Legitimate</b></td>
</tr>
</table>

> [!NOTE]
> The web app is not hosted online yet. To try it, run it on your own computer (see [Run it](#-run-it-on-your-computer)). It takes about 5 minutes.

---

## 🟠 Results

<img src="docs/images/results.svg" alt="Final model results" width="100%"/>

The final model is **XGBoost** (`max_depth=6`, `learning_rate=0.05`, `n_estimators=200`), trained on **60,000 PhreshPhish URLs** with **40 URL features**. It was tested on three test sets, and two of them come from datasets it **never saw** during training.

| Test set | Accuracy | F1 | False alarms | Phishing caught |
|---|:---:|:---:|:---:|:---:|
| 🔵 PhreshPhish test set (newer URLs) | **91.77%** | 0.918 | 5.4% | 89.1% |
| 🔵 PhiUSIIL (never seen) | **93.60%** | 0.922 | 3.2% | 89.3% |
| 🟡 Kaggle (never seen) | **74.88%** | 0.761 | 30.7% | 80.5% |

- **No overfitting:** every Version 2 model has a learning-curve gap below 0.01.
- **Kaggle false alarms:** most of them are old legitimate URLs from 2020 that do not use HTTPS. Today almost every real website uses HTTPS.
- **We tried 18 changes** to fit real-world URLs better (tree depth, more data, cut-off, removing features, adding home pages). None was clearly better, so the final model keeps its tuned settings.

---

## 🟡 Run It on Your Computer

You need **Python 3.12**, **Node.js 18 or newer** and **Git**.

**1. Get the code and install the Python packages**

```bash
git clone https://github.com/imansharinda-ux/DetectIt-ml.git
cd DetectIt-ml
py -3.12 -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
```

**2. Start the API** (keep this window open)

```bash
python -m uvicorn api.main:app --port 8000
```

Open http://localhost:8000/health. You should see `{"status":"ok","model":"XGBoost (Version 2)"}`.

**3. Start the web app** (in a second window)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** and paste a link. The result says **"Score from the DetectIt model"** when the API is used, or **"Demo score"** if the API is not running.

> [!TIP]
> On Windows, if you see *"An Application Control policy has blocked this file"*, run the tools through Python: `python -m pip ...` and `python -m uvicorn ...` (as above), not `pip` or `uvicorn` directly.

<details>
<summary><b>API endpoints</b></summary>
<br/>

| Endpoint | Input | Output |
|---|---|---|
| `GET /health` | – | `{"status": "ok", "model": "XGBoost (Version 2)"}` |
| `POST /predict` | `{"url": "..."}` | `{"url", "phishing_probability", "is_phishing", "model"}` |

Before the model sees a URL, `src/predict.py` adds `https://` if it is missing, makes the scheme and website name lower-case, and adds the missing `/` after the website name, the same as in training.

</details>

<details>
<summary><b>Run the notebooks again</b></summary>
<br/>

The trained model is already in `models/`, so you only need this to repeat the experiments. The datasets are not on GitHub because they are too big.

1. Put these files in the `data/` folder:
   - `PhiUSIIL_Phishing_URL_Dataset.csv` from [UCI](https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset)
   - `dataset_phishing.csv` from [Kaggle](https://www.kaggle.com/datasets/shashwatwork/web-page-phishing-detection-dataset)
   - `phreshphish_urls.csv` (the `url`, `label`, `date` and split columns of [PhreshPhish](https://huggingface.co/datasets/phreshphish/phreshphish))
2. **Version 1:** run `notebooks/01` → `03` (data), then `04` → `11` (one notebook per model), then `12` (comparison).
3. **Version 2:** run `notebooks/version2/01` → `12` in order. Notebook `12` trains and saves the final model.

</details>

---

## 🔷 How We Built It

<img src="docs/images/journey.svg" alt="From Version 1 to the final model" width="100%"/>

### Version 1: PhiUSIIL

| | Training | Testing | Result | What we learned |
|---|---|---|---|---|
| **Experiment 1** | PhiUSIIL (69 features) | PhiUSIIL | 99.9–100% | Too good to be true |
| **Experiment 2** | PhiUSIIL (40 URL features) | PhiUSIIL + Kaggle | 99.8% / **49.6%** | **Dataset bias:** every PhiUSIIL legitimate URL is an `https://www.` home page. The learning curves show no overfitting, and more PhiUSIIL data does not help on Kaggle |
| **Experiment 3** | PhiUSIIL + Kaggle | PhiUSIIL + Kaggle | 99.3% / 89.0% | **Overfitting** on the small Kaggle part (gap 0.12–0.17 for the tree models and KNN) |

So we needed a **bigger and more varied dataset**.

### Version 2: PhreshPhish

- **Training:** PhreshPhish only (2024–2025, legitimate URLs from real browsing).
- **Testing:** the PhreshPhish test split, and PhiUSIIL and Kaggle as datasets the models **never see**.
- **Fix found on the way:** every PhiUSIIL legitimate URL was saved without the `/` after the website name, but no PhreshPhish legitimate URL was. We add the missing `/` before creating the features (`add_root_slash`).
- **Tuning rule:** only settings with a learning-curve gap of 0.01 or less are allowed.

| Model | PhreshPhish test | PhiUSIIL (never seen) | Kaggle (never seen) |
|---|:---:|:---:|:---:|
| **XGBoost** ⭐ | **91.77%** | **93.60%** | **74.88%** |
| Random Forest | 90.03% | 93.32% | 72.17% |
| KNN | 90.39% | 91.63% | 72.67% |
| Decision Tree | 87.10% | 89.28% | 72.21% |
| Logistic Regression | 91.19% | 91.80% | 71.58% |
| SVM | 91.14% | 91.75% | 71.09% |
| Naive Bayes | 85.44% | 91.88% | 67.39% |
| Isolation Forest | 82.60% | 85.92% | 64.95% |

### Datasets

| Dataset | Used for | Size |
|---|---|---|
| [PhiUSIIL Phishing URL Dataset](https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset) (Prasad & Chandra, 2024) | Version 1 training and testing; Version 2 never-seen test | 235,795 URLs |
| [Web Page Phishing Detection Dataset](https://www.kaggle.com/datasets/shashwatwork/web-page-phishing-detection-dataset) (Hannousse & Yahiouche, 2021) | Version 1 Experiments 2 and 3; Version 2 never-seen test | 11,430 URLs |
| [PhreshPhish](https://huggingface.co/datasets/phreshphish/phreshphish) (Dalton et al., 2025) | Version 2 training and testing | 666,315 URLs |

### Algorithms

| Supervised | Unsupervised |
|---|---|
| Logistic Regression · Decision Tree · KNN · Naive Bayes · SVM · Random Forest · **XGBoost** | Isolation Forest |

---

## 📁 Project Structure

```
DetectIt-ml/
├── api/main.py                 FastAPI server for the final model (POST /predict)
├── models/                     final model (detectit_xgboost.json) and model_info.json
├── frontend/                   React + Vite web app (see frontend/README.md)
├── notebooks/
│   ├── 01 – 03                 Version 1 data: EDA, preprocessing, Kaggle dataset
│   ├── 04 – 11                 Version 1 models (one notebook per model)
│   ├── 12_model_comparison     Version 1 comparison
│   └── version2/
│       ├── 01                  PhreshPhish preparation
│       ├── 02 – 09             Version 2 models
│       ├── 10                  comparison and Version 1 vs Version 2
│       ├── 11                  trying changes to fit real-world URLs better
│       └── 12                  training and saving the final model
├── results/                    graphs, confusion matrices, learning curves, metrics
│   └── version2/               Version 2 results
├── src/
│   ├── features.py             the 40 URL features and the "/" fix
│   ├── data.py                 loading the data for each experiment
│   ├── evaluation.py           metrics, tuning, learning curves, plots
│   └── predict.py              loading the final model and scoring a URL
├── docs/images/                README pictures
└── requirements.txt
```

---

## 👥 Team

<div align="center">

| Name | Reg. No |
|---|---|
| Sharinda W.G.I. | EG/2023/5889 |
| Walakanda W.K.C.D. | EG/2023/5939 |
| Nelundeniya N.Y.M. | EG/2023/5748 |
| Koswattage K.S.T. | EG/2023/5687 |

**EC5203 Machine Learning – Mini Project**
<br/>
Department of Electrical and Information Engineering, Faculty of Engineering, University of Ruhuna

</div>
