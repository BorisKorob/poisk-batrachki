// Памятки привязаны к урокам. Пакеты из задач подхватываются автоматически.
(function () {
  const links = {};
  const guide = (id, name, instructions, url) => { links[id] = { name, instructions, url }; };
  const block = (code) => '\n\n~~~text\n' + code + '\n~~~\n';
  const env = '.\\.venv\\Scripts\\python.exe';
  guide('python', 'Python и виртуальное окружение', md`
**В браузере.** В задаче Python напишите ‹print(2 + 3)› и нажмите «Запустить без проверки». Увидите 5. При первом запуске браузер загружает интерпретатор Pyodide.

**На Windows.** Скачайте Python с официального сайта. Если установщик предлагает добавить Python в PATH, отметьте этот пункт. Откройте новое окно PowerShell, перейдите в папку учебного проекта и выполните:
~~~text
python --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip --version
.\.venv\Scripts\python.exe -c "print(2 + 3)"
~~~
Если команда python не найдена, но доступен py, используйте ‹py --version› и ‹py -m venv .venv›. Виртуальное окружение хранит библиотеки проекта отдельно. На Mac и Linux обычно используют ‹python3 -m venv .venv›, а затем ‹./.venv/bin/python›. В следующих инструкциях на этих системах подставьте этот путь вместо команды для Windows.
`, 'https://docs.python.org/3/using/windows.html');
  guide('sql', 'SQL и SQLite', md`
**В браузере.** SQL — язык запросов. Задачи выполняются в SQLite, база курса уже подключена. В SQL-задаче или SQL-песочнице выполните ‹SELECT 2 + 3 AS result;›. Ожидается одна строка со значением 5.

**На Windows.** Для отдельной практики скачайте архив SQLite Command-Line Tools для вашей архитектуры и распакуйте в учебную папку. Откройте PowerShell в этой папке:
~~~text
.\sqlite3.exe --version
.\sqlite3.exe
SELECT 2 + 3 AS result;
.quit
~~~
Так запускается отдельная пустая база. Учебные таблицы доступны в песочнице курса.
`, 'https://www.sqlite.org/download.html');
  guide('postgres', 'PostgreSQL', 'Для практики вне браузера скачайте официальный установщик Windows. Установите сервер и pgAdmin. При настройке задайте пароль пользователя postgres и запомните порт. В pgAdmin подключитесь к localhost с этим портом, выберите базу postgres и в Query Tool выполните ‹SELECT version();›. Внутренние SQL-задачи курса проверяются на SQLite.', 'https://www.postgresql.org/download/windows/');
  guide('clickhouse', 'ClickHouse', 'Для самостоятельной практики на Windows используйте WSL2. В Linux-окружении выполните шаги Quick Install из официальной документации, затем в папке с исполняемым файлом запустите ‹./clickhouse local --query "SELECT version()"›. Для знакомства с синтаксисом достаточно локального режима.', 'https://clickhouse.com/docs/install');
  guide('excel', 'Microsoft Excel', 'Войдите на сайт Microsoft 365 под аккаунтом с лицензией на настольные приложения. Выберите установку приложений, запустите установщик, затем откройте Excel и скачанный файл .xlsx. Для проверки в пустой ячейке введите ‹=2+3›. Для урока с Power Query проверьте наличие команды «Данные → Из текста/CSV» в настольном Excel для Windows.', 'https://support.microsoft.com/en-us/office/lifecycle/officeinstall/download-install-or-reinstall-microsoft-365-or-office-2024-on-a-pc-or-mac');
  guide('powerbi', 'Power BI Desktop', 'На Windows установите Power BI Desktop через Microsoft Store или официальный установщик. Запустите Desktop, выберите «Получить данные → Текст/CSV» и откройте учебный CSV. Убедитесь, что видны столбцы id и date, затем выберите «Преобразовать данные», чтобы открыть Power Query. Для локального упражнения используйте сохранение .pbix.', 'https://learn.microsoft.com/en-us/power-bi/fundamentals/desktop-get-the-desktop');
  guide('tableau', 'Tableau Public Desktop Edition', 'Скачайте настольный Tableau Public для своей ОС и пройдите установку. Запустите приложение, в разделе Connect выберите Text file и откройте учебный sales.csv. Во вкладке Data Source проверьте заголовки и перейдите на Sheet 1. Для публикации в Tableau Public используйте синтетические материалы курса.', 'https://www.tableau.com/products/public/download');
  guide('git', 'Git', 'Установите Git for Windows по официальной инструкции, оставив доступ к Git из терминала. Откройте новое окно PowerShell и введите ‹git --version›. Перейдите в папку учебного проекта. Для локальных учебных коммитов задайте ‹git config user.name "Имя"› и ‹git config user.email "Адрес"› после ‹git init›.', 'https://git-scm.com/install/windows');
  guide('airflow', 'Apache Airflow', 'На Windows нужна Linux-среда WSL2. В PowerShell администратора выполните ‹wsl --install›, затем откройте установленный дистрибутив и проверьте ‹python3 --version›. Внутри Linux создайте и активируйте отдельное окружение (‹python3 -m venv .venv-airflow›, затем ‹source .venv-airflow/bin/activate›). Скопируйте команду установки Airflow 3.x с constraints из Quick Start для своей версии Python. Проверьте ‹airflow version›, затем вернитесь к запуску ‹airflow standalone› в уроке.', 'https://airflow.apache.org/docs/apache-airflow/stable/start.html');
  guide('spark', 'PySpark и Java', 'Откройте официальный раздел Installation и проверьте поддерживаемые версии Java и Python для выбранного PySpark. Установите подходящую Java, откройте новое окно терминала и проверьте ‹java -version›. Если Java есть, но Spark её не находит, проверьте JAVA_HOME. В окружении проекта выполните:' + block(env + ' -m pip install pyspark\n' + env + ' -c "import pyspark; print(pyspark.__version__)"') + 'После импорта выполните пример с SparkSession из урока. Он проверит запуск Java и расчёт в локальном режиме.', 'https://spark.apache.org/docs/latest/api/python/getting_started/install.html');
  guide('docker', 'Docker Desktop', 'На Windows установите Docker Desktop по официальной инструкции и включите WSL2, если это попросит установщик. Откройте Docker Desktop, дождитесь запуска движка, затем выполните в PowerShell ‹docker version› и ‹docker run --rm hello-world›. Вторая команда скачивает и запускает проверочный образ.', 'https://docs.docker.com/desktop/setup/install/windows-install/');
  guide('kubernetes', 'Kubernetes и kubectl', 'Это дополнительный инструмент из блока про развёртывание. Для первых локальных команд установите kubectl по инструкции и проверьте ‹kubectl version --client›. Для упражнений с развёртыванием дополнительно нужен кластер, например локальный кластер Docker Desktop с включённым Kubernetes. После запуска проверьте ‹kubectl get nodes›.', 'https://kubernetes.io/docs/tasks/tools/install-kubectl-windows/');
  guide('torch', 'PyTorch', 'В официальном селекторе выберите свою ОС, Pip, Python и CPU для учебного старта. Выполните выданную команду в окружении проекта: замените первое слово pip или pip3 на ‹' + env + ' -m pip›. Для проверки выполните ‹' + env + ' -c "import torch; print(torch.tensor([2, 3]).sum())"›. Ожидается tensor(5).', 'https://pytorch.org/get-started/locally/');
  guide('sqlite3', 'Модуль sqlite3', 'В обычном Python sqlite3 входит в стандартную библиотеку. Проверьте ‹' + env + ' -c "import sqlite3; print(sqlite3.sqlite_version)"›. В браузерной задаче курса пакет SQLite для Python загружается автоматически.', 'https://docs.python.org/3/library/sqlite3.html');
  guide('stdlib', 'Стандартная библиотека Python', 'Модули csv, json, pathlib, datetime, collections, functools, re и другие входят в Python. Проверьте ‹' + env + ' -c "import csv, json, pathlib; print(pathlib.Path.cwd())"›. Для локального zoneinfo на Windows может понадобиться пакет tzdata, его инструкция появится в соответствующем уроке.', 'https://docs.python.org/3/library/');
  guide('datalens', 'Yandex DataLens', 'Откройте сервис, создайте подключение к учебному CSV, затем датасет и чарт. Установка на компьютер не требуется. В проверочном чарте сопоставьте названия и типы полей с CSV.', 'https://yandex.cloud/ru/docs/datalens/quickstart');
  guide('sheets', 'Google Таблицы', 'Войдите в Google-аккаунт, откройте Google Таблицы, создайте пустую таблицу и выберите «Файл → Импорт». Проверьте формулу ‹=2+3› в пустой ячейке.', 'https://support.google.com/docs/answer/6000292');
  guide('superset', 'Apache Superset', 'Для отдельного знакомства откройте инструкцию Quickstart. Поднимите локальный пример через Docker Compose и сверяйте адрес и данные входа с инструкцией. Для урока на платформе этот развёрнутый сервис необязателен.', 'https://superset.apache.org/docs/quickstart/');
  guide('metabase', 'Metabase', 'Дополнительная BI-система. Воспользуйтесь официальной инструкцией для Docker. После старта контейнера откройте локальный адрес из инструкции и пройдите первоначальную настройку с учебными данными.', 'https://www.metabase.com/docs/latest/installation-and-operation/running-metabase-on-docker');
  guide('redash', 'Redash', 'Дополнительная BI-система. Перед развёртыванием проверьте требования к серверу и выполните шаги официального руководства. После запуска откройте веб-интерфейс и подключите учебный источник данных.', 'https://redash.io/help/open-source/setup/');
  guide('tableauprep', 'Tableau Prep Builder', 'Дополнительный способ подготовить CSV. Установите Prep Builder по официальной инструкции, проверьте доступность лицензии, затем откройте учебный CSV как вход Flow. В том же задании можно очистить данные в Excel или Python.', 'https://help.tableau.com/current/prep/en-us/prep_install.htm');

  const packages = {
    numpy: ['NumPy', 'numpy', 'numpy', 'https://numpy.org/install/', true],
    pandas: ['pandas', 'pandas', 'pandas', 'https://pandas.pydata.org/docs/getting_started/install', true],
    scipy: ['SciPy', 'scipy', 'scipy', 'https://scipy.org/install/', true],
    matplotlib: ['Matplotlib', 'matplotlib', 'matplotlib', 'https://matplotlib.org/stable/install/', true],
    seaborn: ['seaborn', 'seaborn', 'seaborn', 'https://seaborn.pydata.org/installing.html'],
    sklearn: ['scikit-learn', 'scikit-learn', 'sklearn', 'https://scikit-learn.org/stable/install.html', true],
    statsmodels: ['statsmodels', 'statsmodels', 'statsmodels', 'https://www.statsmodels.org/stable/install.html', true],
    tzdata: ['tzdata для zoneinfo', 'tzdata', 'tzdata', 'https://pypi.org/project/tzdata/', true],
    joblib: ['joblib', 'joblib', 'joblib', 'https://joblib.readthedocs.io/en/latest/installing.html', true],
    xgboost: ['XGBoost', 'xgboost', 'xgboost', 'https://xgboost.readthedocs.io/en/stable/install.html'],
    lightgbm: ['LightGBM', 'lightgbm', 'lightgbm', 'https://lightgbm.readthedocs.io/en/stable/Installation-Guide.html'],
    catboost: ['CatBoost', 'catboost', 'catboost', 'https://catboost.ai/docs/en/concepts/python-installation'],
    jupyter: ['JupyterLab', 'jupyterlab', 'jupyterlab', 'https://jupyterlab.readthedocs.io/en/stable/getting_started/installation.html', false, env + ' -m jupyterlab'],
    dbt: ['dbt с DuckDB', 'dbt-duckdb', 'dbt.adapters.duckdb', 'https://github.com/duckdb/dbt-duckdb', false, '.\\.venv\\Scripts\\dbt.exe --version'],
    fastapi: ['FastAPI и Pydantic', '"fastapi[standard]"', 'fastapi, pydantic', 'https://fastapi.tiangolo.com/tutorial/first-steps/'],
    mlflow: ['MLflow', 'mlflow', 'mlflow', 'https://mlflow.org/docs/latest/ml/getting-started/quickstart/'],
    dvc: ['DVC', 'dvc', 'dvc', 'https://dvc.org/doc/install'],
    onnx: ['ONNX', 'onnx', 'onnx', 'https://onnx.ai/onnx/intro/'],
  };
  for (const [id, [name, distribution, imported, url, inBrowser, extra]] of Object.entries(packages)) {
    const where = inBrowser
      ? 'В задачах, которые используют этот пакет, курс загружает его при первом запуске. Для запуска тех же примеров на компьютере установите пакет в окружение проекта.'
      : 'Этот инструмент используйте в локальном окружении при выполнении соответствующего примера.';
    const verify = env + ' -c "import ' + imported + '; print(\'OK\')"';
    guide(id, name, where + ' Выполните в PowerShell из папки проекта после создания .venv:' +
      block(env + ' -m pip install ' + distribution + '\n' + (extra || verify)) +
      (extra ? 'Команда проверки запускает инструмент или показывает его версию.' : 'Ожидаемый результат импорта — OK.'), url);
  }

  const manual = {
    'start-1': ['excel'], 'start-2': ['excel'],
    'sql-1': ['postgres', 'clickhouse'],
    'sql-2': ['postgres'], 'sql2-4': ['postgres'],
    'opszero-1': ['git'], 'opszero-2': ['git'], 'opszero-3': ['airflow'], 'opszero-4': ['airflow'],
    'opszero-5': ['jupyter', 'pandas'], 'opszero-6': ['dbt'], 'opszero-7': ['spark'],
    'finish0-1': ['excel', 'sql', 'python', 'powerbi', 'tableau', 'git'],
    'viz-1': ['datalens', 'sheets', 'superset', 'metabase', 'redash', 'excel', 'powerbi', 'tableau'],
    'mlops-1': ['git', 'dvc', 'mlflow', 'onnx', 'docker', 'kubernetes', 'airflow', 'fastapi'],
    'mljob-1': ['fastapi', 'docker'], 'job-2': ['datalens', 'postgres', 'git', 'jupyter'],
  };
  const browsers = { excel0: 'excel', power0: 'powerbi', tableau0: 'tableau' };
  const patterns = {
    numpy: /\b(?:import|from)\s+numpy\b|\bnp\./,
    pandas: /\b(?:import|from)\s+pandas\b|\bpd\./,
    scipy: /\b(?:import|from)\s+scipy\b|\bscipy\./,
    matplotlib: /\b(?:import|from)\s+matplotlib\b|\bplt\./,
    seaborn: /\b(?:import|from)\s+seaborn\b|\bsns\./,
    sklearn: /\b(?:import|from)\s+sklearn\b|scikit-learn/,
    statsmodels: /\b(?:import|from)\s+statsmodels\b/,
    joblib: /\bjoblib\b/,
    torch: /\b(?:import|from)\s+torch\b|\bPyTorch\b/,
    sqlite3: /\b(?:import|from)\s+sqlite3\b/,
    tzdata: /\b(?:zoneinfo|tzdata)\b/,
    stdlib: /\b(?:import|from)\s+(?:json|csv|pathlib|collections|functools|datetime|re|itertools|heapq|math|statistics|dataclasses|operator|contextlib)\b/,
    xgboost: /\bXGBoost\b/i, lightgbm: /\bLightGBM\b/i, catboost: /\bCatBoost\b/i,
    tableauprep: /\bTableau Prep\b/,
  };
  for (const [id, module] of Object.entries(COURSE.mods)) {
    module.lessons.forEach((lesson, index) => {
      const tasks = lesson.tasks.flat();
      const tools = new Set();
      const theory = [lesson.title, lesson.theory, lesson.workedExample?.example].join('\n');
      const code = tasks.map(t => [t.text, t.setup, t.starter, t.solution, t.test].join('\n')).join('\n');
      if (tasks.some(t => t.type === 'py') || /~~~py\b/.test(theory) || id === 'pyzero') tools.add('python');
      if (tasks.some(t => t.type === 'sql') || /~~~sql\b/.test(theory) || id === 'sqlzero') tools.add('sql');
      if (browsers[id]) tools.add(browsers[id]);
      for (const tool of manual[id + '-' + (index + 1)] || []) tools.add(tool);
      if (tasks.some(t => t.data?.length)) { tools.add('numpy'); tools.add('pandas'); }
      for (const [tool, pattern] of Object.entries(patterns)) {
        if (pattern.test(theory) || pattern.test(code)) tools.add(tool);
      }
      for (const task of tasks) {
        for (const pkg of task.pkgs || []) tools.add(pkg === 'scikit-learn' ? 'sklearn' : pkg);
      }
      const localPython = [...tools].some(tool =>
        Object.hasOwn(packages, tool) || ['torch', 'sqlite3', 'stdlib', 'spark'].includes(tool));
      const guides = [...tools].filter(tool => tool !== 'python').map(tool =>
        links[tool] || {
          name: tool,
          instructions: 'Браузерная задача загружает этот пакет при запуске. Для локального запуска проверьте инструкции и поддерживаемые версии на странице пакета.',
          url: 'https://pypi.org/search/?q=' + encodeURIComponent(tool),
        });
      lesson.toolGuides = localPython || tools.has('python') ? [links.python, ...guides] : guides;
    });
  }
})();
