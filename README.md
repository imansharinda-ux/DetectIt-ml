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

DetectIt checks a web link and tells you if it is a **phishing** site or a **legitimate** one. You paste a link and get a phishing score from 0 to 100, the reasons behind it and what to do next. The page is **never opened**: a machine learning model reads the text of the URL, and then the app checks the website against lists of known, popular and look-alike websites and does a few live checks (website age, HTTPS certificate, phishing blocklist), like website checkers such as ScamAdviser.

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
<tr>
<td width="50%"><img src="docs/images/lookalike.png" alt="Look-alike website"/></td>
<td width="50%"><img src="docs/images/popular.png" alt="Popular website"/></td>
</tr>
<tr>
<td align="center"><b>Look-alike website</b>: <code>roblox.com.ml</code> copies the name of <code>roblox.com</code> → <b>90 · Phishing</b></td>
<td align="center"><b>Popular website</b>: <code>imdb.com</code> is number 273 in the Tranco list → <b>0 · Legitimate</b></td>
</tr>
<tr>
<td colspan="2"><img src="docs/images/colab.png" alt="Known website with shared content"/></td>
</tr>
<tr>
<td colspan="2" align="center"><b>Known website where anyone can share content</b> (Google Colab, Docs, Drive, Figma, Postman, …): shown as legitimate, with a warning that the shared page can still be a scam</td>
</tr>
</table>

> [!NOTE]
> The web app is not hosted online yet. To try it, run it on your own computer (see [Run it](#-run-it-on-your-computer)). It takes about 5 minutes.

---

## 🟠 Results

<img src="docs/images/results.svg" alt="Final model results" width="100%"/>

The final model is **XGBoost** (`max_depth=7`, `learning_rate=0.1`, `n_estimators=500`), trained on **361,185 PhreshPhish URLs** with **41 URL features** and **1,500 URL words** (TF-IDF). It was tested on three test sets, and two of them come from datasets it **never saw** during training. We also tested it on **163,224 brand-new phishing URLs from 2026** (OpenPhish), found a whole year after the training data ends.

| Test set | Accuracy | F1 | False alarms | Phishing caught |
|---|:---:|:---:|:---:|:---:|
| 🔵 PhreshPhish test set (newer URLs) | **93.05%** | 0.930 | 3.9% | 90.2% |
| 🔵 PhiUSIIL (never seen) | **94.14%** | 0.928 | 2.4% | 89.5% |
| 🟡 Kaggle (never seen) | **77.49%** | 0.782 | 26.4% | 81.4% |
| 🟠 OpenPhish 2026 (brand-new phishing only) | – | – | – | **90.9%** |

- **Fixing the underfitting** (notebook `version2/15`): the first Version 2 model (depth 4, 60,000 URLs) had a small gap (0.007) but validation F1 0.942, below 0.95, so it was **underfitting** by our rule. **PCA did not help** (it kept 24 of 41 features and the scores went down). Adding the **words of the URL** as features, using **all 361,185 training URLs** and depth 7 gave a **good fit**: training F1 0.968, validation F1 0.962, gap 0.006. It was chosen on the check sets, and the test sets were used only once.
- **Free hosting services:** the new `OnHostingService` feature (a page on `someone.webflow.io`, `someone.weebly.com`, …) is the most important feature. It stopped the model from calling every `.io` or `.dev` website phishing, and cut the false alarms on the PhreshPhish test set from 6.6% to 4.6%.
- **Kaggle false alarms:** most of them are old legitimate URLs from 2020 that do not use HTTPS. Today almost every real website uses HTTPS.
- **Kaggle is still the hardest set,** because it is old data from 2020.

### The Whole App

<img src="docs/images/pipeline.svg" alt="How DetectIt decides" width="100%"/>

The model only reads the URL. It does not know which websites are famous, or who owns a website. So the app adds these steps after the model:

| Step | What it does | Tested in |
|---|---|---|
| **1. Model** | XGBoost score from the 41 URL features and the URL words | notebooks `02` – `12`, `15` |
| **2. Known websites** | About 220 hand-picked websites (`src/known_sites.py`). A real Google, GitHub, Spring or Postman link gets at most 5, or at most 20 with a warning on websites where anyone can share content (Docs, Drive, Colab, Figma, Postman, …) | notebook `12` |
| **3. Popular websites** | The top 10,000 websites of the [Tranco list](https://tranco-list.eu/), **without the 278 websites that had phishing in the training data** (GitBook, Weebly, link shorteners, …). A popular website gets at most 5 | notebook `13` |
| **4. Look-alike websites** | A brand website inside the address (`paypal.com.secure-login.xyz`), a brand name with another ending (`roblox.com.ml`) or with one letter changed (`robiox.com`) gets at least 90 | notebook `14` |
| **5. Live checks** | Needs the internet. Phishing blocklist ([OpenPhish](https://openphish.com/), raises to 99), website age from [RDAP](https://rdap.org/) (less than 30 days: at least 60; more than 3 years with a valid HTTPS certificate: at most 35, unless the model is very sure), HTTPS certificate and whether the website is online | app only (needs live websites) |

Results of steps 1 – 4 together:

| Test set | Model only: false alarms / phishing caught | Whole app: false alarms / phishing called phishing + shown as Unverified |
|---|:---:|:---:|
| PhreshPhish test set | 3.88% / 90.17% | **3.37%** / 70.38% + 19.77% |
| PhiUSIIL (never seen) | 2.43% / 89.49% | 2.44% / 58.73% + 30.50% |
| Kaggle (never seen) | 26.39% / 81.44% | **21.29%** / 63.97% + 15.56% |
| OpenPhish July – December 2026 | – / 91.53% | – / 38.16% + 54.66% |

A page on a free hosting service (`someone.weebly.com`, …) is shown as **Unverified** (score at most 45), not as phishing, unless it copies a brand or is in the blocklist. Most new phishing is on these services, so many phishing pages are shown as Unverified, and the user is told to be careful. Almost no legitimate URL is shown as Unverified (0.07% – 0.32%, Kaggle 4.4%).

> [!IMPORTANT]
> The live checks follow the same ideas as website checkers like [ScamAdviser](https://www.scamadviser.com/articles/scamadviser-algorithm-explainer) (website age, certificate, blocklists, popularity). We could not test them on our datasets, because most phishing websites in the datasets are already offline. The numbers they use (30 days, 3 years, 35, 60) are rules we chose, not learned from data. To make a connection for the certificate check, the app only opens a secure connection to the website; it never downloads the page.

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

Open **http://localhost:5173** and paste a link. The live checks need the internet; set `DETECTIT_LIVE_CHECKS=0` before starting the API to turn them off. The result says **"Score from the DetectIt model"** when the API is used, or **"Demo score"** if the API is not running.

> [!TIP]
> On Windows, if you see *"An Application Control policy has blocked this file"*, run the tools through Python: `python -m pip ...` and `python -m uvicorn ...` (as above), not `pip` or `uvicorn` directly.

<details>
<summary><b>API endpoints</b></summary>
<br/>

| Endpoint | Input | Output |
|---|---|---|
| `GET /health` | – | `{"status": "ok", "model": "XGBoost (Version 2)"}` |
| `POST /predict` | `{"url": "...", "live_checks": true}` | `{"url", "phishing_probability", "model_probability", "is_phishing", "known_site", "lookalike", "checks", "check_reasons", "model"}` |

Before the model sees a URL, `src/predict.py` adds `https://` if it is missing, makes the scheme and website name lower-case, removes the query part (after `?` or `#`) and adds the missing `/` after the website name, the same as in training. Then it does steps 2 – 5 above. `phishing_probability` is the final score, `model_probability` is the score from the model alone, `known_site` says if the website is a known or popular website (with its Tranco `rank`), `lookalike` names the copied brand, `checks` holds the live check results and `check_reasons` says how they changed the score.

</details>

<details>
<summary><b>Run the notebooks again</b></summary>
<br/>

The trained model is already in `models/`, so you only need this to repeat the experiments. The datasets are not on GitHub because they are too big.

1. Put these files in the `data/` folder:
   - `PhiUSIIL_Phishing_URL_Dataset.csv` from [UCI](https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset)
   - `dataset_phishing.csv` from [Kaggle](https://www.kaggle.com/datasets/shashwatwork/web-page-phishing-detection-dataset)
   - `phreshphish_urls.csv` (the `url`, `label`, `date` and split columns of [PhreshPhish](https://huggingface.co/datasets/phreshphish/phreshphish))
   - `tranco_top-1m.csv.zip`: the [Tranco list](https://tranco-list.eu/list/8PNVV/1000000) with ID 8PNVV
   - `openphish_2026.csv`: every URL of the [OpenPhish community feed](https://github.com/openphish/public_feed) from 2026 (clone the repository and read each version of `feed.txt` with `git show`; see notebook `13`)
2. **Version 1:** run `notebooks/01` → `03` (data), then `04` → `11` (one notebook per model), then `12` (comparison).
3. **Version 2:** run `notebooks/version2/01` → `14` in order. Notebook `12` trains and saves the final model, `13` saves `models/popular_sites.txt` and `14` saves `models/lookalike_brands.json`.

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
- **Two fixes found on the way:** the datasets saved their URLs in different ways, and the models learned these differences instead of phishing:
  - Every PhiUSIIL legitimate URL was saved without the `/` after the website name, but no PhreshPhish legitimate URL was. We add the missing `/`.
  - Almost no PhreshPhish legitimate URL has a query part (`?v=...`), so a YouTube video link was called phishing. We remove the part after `?` or `#`.
  - `standardise_url()` in `src/features.py` does both, for training and in the app.
- **A new feature:** 98% of `.io`, `.dev` and `.app` URLs in the training data are phishing, because they are pages on free hosting services. So the model learned "`.io` means phishing", and real websites like `app.rentcast.io` were called phishing. The new `OnHostingService` feature (`src/hosting.py`, using the [Public Suffix List](https://publicsuffix.org/)) gives the model the real reason.
- **Tuning rule:** only settings with a learning-curve gap of 0.01 or less are allowed.

| Model | PhreshPhish test | PhiUSIIL (never seen) | Kaggle (never seen) |
|---|:---:|:---:|:---:|
| **XGBoost** ⭐ | **90.98%** | 93.48% | **73.97%** |
| Random Forest | 89.12% | **93.49%** | 69.46% |
| Logistic Regression | 90.20% | 92.56% | 70.50% |
| SVM | 90.13% | 92.46% | 70.00% |
| KNN | 87.49% | 90.90% | 69.37% |
| Decision Tree | 87.85% | 93.28% | 66.62% |
| Isolation Forest | 78.67% | 87.21% | 64.73% |
| Naive Bayes | 84.43% | 92.89% | 63.10% |

### Datasets

| Dataset | Used for | Size |
|---|---|---|
| [PhiUSIIL Phishing URL Dataset](https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset) (Prasad & Chandra, 2024) | Version 1 training and testing; Version 2 never-seen test | 235,795 URLs |
| [Web Page Phishing Detection Dataset](https://www.kaggle.com/datasets/shashwatwork/web-page-phishing-detection-dataset) (Hannousse & Yahiouche, 2021) | Version 1 Experiments 2 and 3; Version 2 never-seen test | 11,430 URLs |
| [PhreshPhish](https://huggingface.co/datasets/phreshphish/phreshphish) (Dalton et al., 2025) | Version 2 training and testing | 666,315 URLs |
| [OpenPhish community feed](https://github.com/openphish/public_feed) | Test on brand-new phishing (January – December 2026) | 163,224 phishing URLs |
| [Tranco list](https://tranco-list.eu/) 8PNVV (Le Pochat et al., 2019) | Popular websites and brand names | 1,000,000 websites |

### Algorithms

| Supervised | Unsupervised |
|---|---|
| Logistic Regression · Decision Tree · KNN · Naive Bayes · SVM · Random Forest · **XGBoost** | Isolation Forest |

---

## 📁 Project Structure

```
DetectIt-ml/
├── api/main.py                 FastAPI server for the final model (POST /predict)
├── models/                     final model, model_info.json, popular_sites.txt, lookalike_brands.json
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
│       ├── 12                  training and saving the final model
│       ├── 13                  popular websites (Tranco) and brand-new 2026 phishing
│       ├── 14                  look-alike websites
│       └── 15                  fixing the underfitting (URL words, more data; PCA tried)
├── results/                    graphs, confusion matrices, learning curves, metrics
│   └── version2/               Version 2 results
├── src/
│   ├── features.py             the 40 URL features and standardise_url()
│   ├── hosting.py              the OnHostingService feature
│   ├── data.py                 loading the data for each experiment
│   ├── evaluation.py           metrics, tuning, learning curves, plots
│   ├── known_sites.py          known websites and popular websites
│   ├── lookalike.py            look-alike website check
│   ├── site_checks.py          live checks: blocklist, website age, certificate
│   └── predict.py              the whole app: model and all checks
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
