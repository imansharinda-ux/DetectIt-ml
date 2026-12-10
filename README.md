# DetectIt

**Intelligent Web Threat Detection Using Machine Learning**

DetectIt detects phishing URLs using machine learning. In Version 1, we compare 8 algorithms in three experiments:

- **Experiment 1:** train and test on the PhiUSIIL Phishing URL Dataset with all 69 features (URL and web page features).
- **Experiment 2:** train on PhiUSIIL with the 40 features that can be created from a URL, and test on a second dataset (Kaggle) that the model has never seen.
- **Experiment 3:** train on PhiUSIIL and Kaggle together with the 40 URL features, and test on each dataset separately.

### Version 1 Results
| Experiment | Result | Finding |
|---|---|---|
| 1 | 99.9–100% on PhiUSIIL (7 supervised models) | Scores are too good to be true |
| 2 | 99.7–99.8% on PhiUSIIL, but only 49.5–52.5% on Kaggle | **Dataset bias:** every PhiUSIIL legitimate URL is an `https://www.` home page |
| 3 | Best: XGBoost, 99.3% on PhiUSIIL and 89.0% on Kaggle | **Overfitting** on the small Kaggle part (learning curve gap 0.12–0.17 for the tree models and KNN) |

So we need a bigger and more varied dataset, which we test in Version 2.

## Datasets
| Dataset | Use | Size |
|---|---|---|
| [PhiUSIIL Phishing URL Dataset](https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset) (Prasad & Chandra, 2024) | Experiments 1–3: training (80%) and testing (20%) | 235,795 URLs, 54 features |
| [Web Page Phishing Detection Dataset](https://www.kaggle.com/datasets/shashwatwork/web-page-phishing-detection-dataset) (Hannousse & Yahiouche, 2021) | Experiment 2: testing only. Experiment 3: training (80%) and testing (20%) | 11,430 URLs, 87 features |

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
│   └── model_template.ipynb        # starting point for every model notebook
├── frontend/                       # React + Vite web app where users check a link (see frontend/README.md)
├── results/                        # graphs, confusion matrices and metric tables
├── src/
│   ├── features.py                 # feature engineering functions
│   ├── data.py                     # loading the processed data for the experiments
│   └── evaluation.py               # shared metrics, cross-validation, sample weights, plots and result saving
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

## Web App
The `frontend/` folder has the DetectIt web app (React + Vite). Users paste a link and get a phishing score from 0 to 100 with the reasons behind it.

```bash
cd frontend
npm install
npm run dev
```
Until the API is connected, the app uses a demo score made in the browser. See `frontend/README.md` to connect the trained model.

## Team
| Name | Reg. No |
|---|---|
| Sharinda W.G.I. | EG/2023/5889 |
| Walakanda W.K.C.D. | EG/2023/5939 |
| Nelundeniya N.Y.M. | EG/2023/5748 |
| Koswattage K.S.T. | EG/2023/5687 |

EC5203 Machine Learning – Mini Project
Department of Electrical and Information Engineering, Faculty of Engineering, University of Ruhuna
