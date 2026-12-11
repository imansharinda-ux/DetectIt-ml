# DetectIt

**Intelligent Web Threat Detection Using Machine Learning**

DetectIt detects phishing URLs using machine learning. We compare 8 algorithms in two versions.

In **Version 1**, we use three experiments:

- **Experiment 1:** train and test on the PhiUSIIL Phishing URL Dataset with all 69 features (URL and web page features).
- **Experiment 2:** train on PhiUSIIL with the 40 features that can be created from a URL, and test on a second dataset (Kaggle) that the model has never seen.
- **Experiment 3:** train on PhiUSIIL and Kaggle together with the 40 URL features, and test on each dataset separately.

### Version 1 Results
| Experiment | Result | Finding |
|---|---|---|
| 1 | 99.9–100% on PhiUSIIL (7 supervised models) | Scores are too good to be true |
| 2 | 99.7–99.8% on PhiUSIIL, but only 49.5–52.5% on Kaggle | **Dataset bias:** every PhiUSIIL legitimate URL is an `https://www.` home page. The learning curves show no overfitting, and more PhiUSIIL data does not help on Kaggle |
| 3 | Best: XGBoost, 99.3% on PhiUSIIL and 89.0% on Kaggle | **Overfitting** on the small Kaggle part (learning curve gap 0.12–0.17 for the tree models and KNN) |

So we need a bigger and more varied dataset, which we test in Version 2.

In **Version 2**, we train every model on the [PhreshPhish](https://huggingface.co/datasets/phreshphish/phreshphish) dataset only (60,000 URLs, 2024–2025) with the 40 URL features. We test on the PhreshPhish test split and on the PhiUSIIL and Kaggle test sets, which the models **never see** during training. Tuning only allows settings with a learning-curve gap of 0.01 or less, so no model overfits.

### Version 2 Results (XGBoost, the best model)
| Test set | Accuracy | False alarms | Phishing caught |
|---|---|---|---|
| PhreshPhish test set (newer URLs) | 91.77% | 5.4% | 89.1% |
| PhiUSIIL (never seen) | 93.60% | 3.2% | 89.3% |
| Kaggle (never seen) | 74.88% (Version 1 Exp 2: 49.57%) | 30.7% | 80.5% |

We also tried 18 changes to make XGBoost fit real-world URLs better (tree depth, more data, cut-off, removing the HTTPS or `www` feature, adding legitimate home pages), chosen on separate check sets. None was clearly better, so the final model keeps its settings. Most remaining false alarms are old legitimate Kaggle URLs (2020) without HTTPS.

## Datasets
| Dataset | Use | Size |
|---|---|---|
| [PhiUSIIL Phishing URL Dataset](https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset) (Prasad & Chandra, 2024) | Experiments 1–3: training (80%) and testing (20%) | 235,795 URLs, 54 features |
| [Web Page Phishing Detection Dataset](https://www.kaggle.com/datasets/shashwatwork/web-page-phishing-detection-dataset) (Hannousse & Yahiouche, 2021) | Experiment 2: testing only. Experiment 3: training (80%) and testing (20%) | 11,430 URLs, 87 features |
| [PhreshPhish](https://huggingface.co/datasets/phreshphish/phreshphish) (Dalton et al., 2025) | Version 2: training (60,000 URLs) and testing (15,000 newer URLs) | 666,315 URLs |

## Algorithms
| Type | Algorithms |
|---|---|
| Supervised | Logistic Regression, Decision Tree, KNN, Naive Bayes, SVM, Random Forest, XGBoost |
| Unsupervised | Isolation Forest |

## Project Structure
```
DetectIt-ml/
├── data/                           # datasets (not pushed to GitHub)
│   └── processed/                  # cleaned files created by the notebooks
├── notebooks/
│   ├── 01_eda.ipynb                # exploratory data analysis
│   ├── 02_preprocessing.ipynb      # cleaning, feature engineering and train/test split
│   ├── 03_external_dataset.ipynb   # preparing the second dataset and splitting it 80/20
│   ├── 04_xgboost.ipynb            # one notebook for each model
│   ├── 05_random_forest.ipynb
│   ├── 06_decision_tree.ipynb
│   ├── 07_logistic_regression.ipynb
│   ├── 08_knn.ipynb
│   ├── 09_svm.ipynb
│   ├── 10_naive_bayes.ipynb
│   ├── 11_isolation_forest.ipynb
│   ├── 12_model_comparison.ipynb   # comparing all models in the three experiments
│   ├── version2/
│   │   ├── 01_phreshphish_dataset.ipynb        # preparing PhreshPhish
│   │   ├── 02_xgboost.ipynb ... 09_isolation_forest.ipynb   # one notebook for each model
│   │   ├── 10_model_comparison.ipynb           # comparing all models and Version 1 vs Version 2
│   │   ├── 11_improving_real_world_fit.ipynb   # trying changes to fit real-world URLs better
│   │   └── 12_final_model.ipynb                # training and saving the final model
│   └── model_template.ipynb        # starting point for every model notebook
├── api/
│   └── main.py                     # FastAPI server for the final model (POST /predict)
├── models/                         # final model (detectit_xgboost.json) and model_info.json
├── frontend/                       # React + Vite web app where users check a link (see frontend/README.md)
├── results/                        # graphs, confusion matrices and metric tables (Version 2 in results/version2/)
├── src/
│   ├── features.py                 # feature engineering functions
│   ├── data.py                     # loading the processed data for the experiments
│   ├── evaluation.py               # shared metrics, cross-validation, sample weights, plots and result saving
│   └── predict.py                  # loading the final model and scoring a URL
├── requirements.txt
└── README.md
```

## Setup
```bash
git clone https://github.com/imansharinda-ux/DetectIt-ml.git
cd DetectIt-ml
py -3.12 -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

## How to Run
1. Download the [PhiUSIIL dataset](https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset) and place `PhiUSIIL_Phishing_URL_Dataset.csv` in the `data/` folder.
2. Download the [Web Page Phishing Detection Dataset](https://www.kaggle.com/datasets/shashwatwork/web-page-phishing-detection-dataset) and place `dataset_phishing.csv` in the `data/` folder.
3. Run `notebooks/01_eda.ipynb` to explore the data.
4. Run `notebooks/02_preprocessing.ipynb` to create the training and test files in `data/processed/`.
5. Run `notebooks/03_external_dataset.ipynb` to create the training and test parts of the second dataset in `data/processed/`.
6. Run the model notebooks `04` to `11`. Each one saves its results in `results/`.
7. Run `notebooks/12_model_comparison.ipynb` to compare all models in the three experiments.
8. For Version 2, download `phreshphish_urls.csv` (the `url`, `label`, `date` and split columns of [PhreshPhish](https://huggingface.co/datasets/phreshphish/phreshphish)) into `data/`, then run the notebooks in `notebooks/version2/` in order (`01` to `12`).

## Web App
The final model (XGBoost, Version 2) is saved in `models/` by `notebooks/version2/12_final_model.ipynb`. The `api/` folder serves it, and the `frontend/` web app (React + Vite) shows the result: users paste a link and get a phishing score from 0 to 100 with the reasons behind it.

1. Start the API (from the project folder, with the virtual environment active):
```bash
uvicorn api.main:app --port 8000
```
2. In a second terminal, start the web app:
```bash
cd frontend
npm install
npm run dev
```
3. Open http://localhost:5173 and check a link. The result shows "Score from the DetectIt model" when the API is used, or "Demo score" if the API is not running.

| API endpoint | Input | Output |
|---|---|---|
| `GET /health` | – | `{"status": "ok", "model": "XGBoost (Version 2)"}` |
| `POST /predict` | `{"url": "..."}` | `{"url", "phishing_probability", "is_phishing", "model"}` |

## Team
| Name | Reg. No |
|---|---|
| Sharinda W.G.I. | EG/2023/5889 |
| Walakanda W.K.C.D. | EG/2023/5939 |
| Nelundeniya N.Y.M. | EG/2023/5748 |
| Koswattage K.S.T. | EG/2023/5687 |

EC5203 Machine Learning – Mini Project
Department of Electrical and Information Engineering, Faculty of Engineering, University of Ruhuna
