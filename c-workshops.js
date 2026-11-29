// Сочетания модели и проверки образуют самостоятельные задания на общих данных.
(function () {
  function workshop(module, title, theory, tables, preparation, models, audits) {
    const tasks = [];
    for (const [modelName, specification, fit] of models) {
      for (const [auditName, requirement, evaluate, level] of audits) {
        tasks.push(TK.py(modelName + ' · ' + auditName,
          theory + '\n\n' + specification + '\n\n' + requirement,
          [preparation, fit, evaluate].join('\n'), ['result'],
          { data: tables, level }));
      }
    }
    addHard(module, tasks, title, theory);
  }

  const forecastModels = [
    ['Сезонная медиана', 'Прогноз — медиана наблюдений 7, 14 и 21 день назад.',
      'pred = pd.concat([y.shift(k) for k in (7,14,21)],axis=1).median(axis=1,skipna=False)'],
    ['Поправка на тренд', 'К значению недельной давности добавьте разность средних за последние и предпоследние 7 дней до прогноза. Ограничьте прогноз снизу нулём.',
      'week = y.shift(1).rolling(7).mean()\npred = (y.shift(7)+week-week.shift(7)).clip(lower=0)'],
    ['Локальный ансамбль', 'Смешайте прогнозы с лагами 1 и 7 с весами, обратно пропорциональными их MAE за 14 предыдущих дней плюс 1.',
      'p,q = y.shift(1),y.shift(7)\na = 1/(1+(y-p).abs().shift(1).rolling(14).mean())\nb = 1/(1+(y-q).abs().shift(1).rolling(14).mean())\npred = (a*p+b*q)/(a+b)'],
    ['Устойчивая сезонность', 'Возьмите значение недельной давности и добавьте медиану последних 14 известных отклонений от недельного лага. Ограничьте прогноз снизу нулём.',
      'base = y.shift(7)\npred = (base+(y-base).shift(1).rolling(14).median()).clip(lower=0)'],
    ['Адаптивный лаг', 'Ежедневно выбирайте лаг 1, 7 или 14 с минимальной MAE за предыдущие 14 дней. Ничья — меньший лаг.',
      'lags = [1,7,14]\nloss = pd.DataFrame({k:(y-y.shift(k)).abs().shift(1).rolling(14).mean() for k in lags})\npred = pd.Series(np.nan,index=y.index)\nfor date,row in loss.dropna().iterrows():\n    pred.loc[date] = y.loc[date-pd.Timedelta(days=int(row.idxmin()))]']
  ];
  const forecastAudits = [
    ['Стоимость ошибки','Дефицит единицы стоит 4, избыток — 1. Верните суммарные потери.', 'e = (y-pred).tail(28)\nresult = (4*e.clip(lower=0)+(-e).clip(lower=0)).sum()',2],
    ['Недельный бюджет','Разделите тест от начала на четыре блока по 7 дней. Верните максимальное абсолютное отклонение суммы прогноза от суммы спроса в блоке.', 'e = (y-pred).tail(28)\nresult = e.groupby(np.arange(28)//7).sum().abs().max()',2],
    ['Резерв мощности','К прогнозу ежедневно прибавляйте 90-й процентиль ошибок y−прогноз за 28 предыдущих дней (линейная интерполяция). Верните долю дней теста, когда мощности хватило.', 'e = y-pred\nq = e.shift(1).rolling(28).quantile(.9)\nresult = (e.tail(28)<=q.tail(28)).mean()',3],
    ['Цена хранения','Стартуйте с пустым складом. Каждый день поступает округлённый вверх прогноз, удовлетворите спрос, потерянный спрос не переносите. Стоимость — 5 за каждую потерянную единицу и 1 за единицу остатка на конец каждого дня. Верните сумму.', 'stock = result = 0\nfor actual, planned in zip(y.tail(28),pred.tail(28)):\n    balance = stock+int(np.ceil(planned))-actual\n    stock = max(0,balance)\n    result += stock+5*max(0,-balance)',3],
    ['Парный бутстрап','Сравните с лагом 7 по разности абсолютных ошибок модели минус базы. Разбейте тест на четыре последовательные недели и переберите все 4⁴ выборки из четырёх недель с возвращением. Верните 95-й процентиль средних разностей (линейная интерполяция).', 'import itertools\nd = ((y-pred).abs()-(y-y.shift(7)).abs()).tail(28).to_numpy().reshape(4,7).mean(axis=1)\nresult = np.quantile([np.mean(v) for v in itertools.product(d,repeat=4)],.95)',3],
    ['Смена режима','Накопите CUSUM по ошибке y−прогноз, вычитая ежедневно среднюю ошибку за 28 дней ДО теста и допуск 0.5. Начните с нуля, ограничивайте снизу нулём. Верните пик за тест.', 'e = y-pred\nmu = e.iloc[-56:-28].mean()\ns = result = 0\nfor v in e.tail(28):\n    s = max(0,s+v-mu-.5)\n    result = max(result,s)',3],
    ['Интервал прогноза','Используйте 28 предыдущих абсолютных ошибок. Радиус интервала — 27-я по возрастанию ошибка. Верните средний interval score для 90% интервала: ширина плюс 20-кратный выход за ближайшую границу.', 'e = (y-pred).abs()\nr = e.shift(1).rolling(28).apply(lambda w:np.sort(w)[26],raw=True)\nresult = (2*r+20*(e-r).clip(lower=0)).tail(28).mean()',3],
    ['Отбор по валидации','За 28 дней перед тестом подберите добавку из −2,0,2, минимизируя среднюю потерю 3 за недопрогноз и 1 за перепрогноз. Ничья — меньшая добавка. Прогноз после добавки ограничьте нулём. Верните среднюю потерю на тесте.', 'def loss(k):\n    e = y-(pred+k).clip(lower=0)\n    return 3*e.clip(lower=0)+(-e).clip(lower=0)\nk = min([-2,0,2],key=lambda k:loss(k).iloc[-56:-28].mean())\nresult = loss(k).tail(28).mean()',3]
  ];
  workshop('mlts','Лаборатория прогноза спроса',
    'Постройте ежедневный ряд числа доставленных заказов от первой до последней доставки, пропуски заполните нулями. Используйте только известное к утру дня прогноза. Тест — последние 28 дней. Сохраните ответ в result.',
    ['orders'], 'o = orders.query("status == \'delivered\'")\ny = o.groupby(o.order_date.dt.normalize()).size().asfreq("D",fill_value=0)',forecastModels,forecastAudits);

  const pricingModels = [
    ['Регион', 'Сегмент — регион.', 'key = d.region'],
    ['Возраст и продукт', 'Сегмент — пара (продукт, возраст водителя меньше 30 лет).', 'key = list(zip(d["product"],d.driver_age<30))'],
    ['Стаж и мощность', 'Сегмент — пара (стаж менее 5 лет, мощность свыше 120).','key = list(zip(d.experience<5,d.car_power>120))'],
    ['Бонус-малус', 'Сегмент — пара (продукт, КБМ больше 1).','key = list(zip(d["product"],d.kbm>1))'],
    ['Региональный тариф', 'Сегмент — пара (регион, продукт).','key = list(zip(d.region,d["product"]))']
  ].map(([name,spec,key])=>[name,spec+' Обучите ставку сегмента (L+50r)/(E+50), где r — общая ставка обучения, L — убыток и E — экспозиция. Для неизвестного сегмента используйте r. Прогноз договора равен ставке × экспозиция.',
    key+'\nd["segment"] = key\na = d[d.start_date.dt.year < d.start_date.dt.year.max()]\nb = d[d.start_date.dt.year == d.start_date.dt.year.max()].copy()\nr = a.loss.sum()/a.exposure.sum()\ng = a.groupby("segment")[["loss","exposure"]].sum()\nrates = (g.loss+50*r)/(g.exposure+50)\nb["pred"] = b.segment.map(rates.to_dict()).fillna(r)*b.exposure']);
  const pricingAudits = [
    ['Калибровка','Верните отношение суммы фактических убытков к сумме прогнозов теста.', 'result = b.loss.sum()/b.pred.sum()',2],
    ['Отбор дорогих рисков','Отберите верхние 20% договоров по прогнозу на договор (округлите размер вверх, ничья — меньший policy_id). Верните долю фактического убытка теста в них.', 'q = b.sort_values(["pred","policy_id"],ascending=[False,True]).head(int(np.ceil(len(b)*.2)))\nresult = q.loss.sum()/b.loss.sum()',2],
    ['Коридор тарифа','Ограничьте прогноз каждого договора коридором 0.6–1.4 его премии, затем умножьте все ограниченные значения на общий коэффициент до суммы исходного прогноза. Верните долю договоров, снова оказавшихся вне коридора (допуск 1e−8).','v = b.pred.clip(lower=.6*b.premium,upper=1.4*b.premium)\nv *= b.pred.sum()/v.sum()\nresult = ((v<.6*b.premium-1e-8)|(v>1.4*b.premium+1e-8)).mean()',3],
    ['Хвост убытков','Определите 95-й процентиль положительных договорных убытков на обучении (линейный). На тесте удвойте только часть убытка сверх этого порога. Верните отношение стрессового убытка к прогнозу.', 'cap = a.loc[a.loss>0,"loss"].quantile(.95)\nresult = (b.loss+(b.loss-cap).clip(lower=0)).sum()/b.pred.sum()',3],
    ['Региональный дефицит','Для каждого региона исключите договор с наибольшим убытком (ничья — меньший policy_id). Верните максимальное по регионам отношение остаточного убытка к остаточному прогнозу.', 'v = b.sort_values(["loss","policy_id"],ascending=[False,True])\nv = v[v.groupby("region").cumcount()>0]\ng = v.groupby("region")[["loss","pred"]].sum()\nresult = (g.loss/g.pred).max()',3],
    ['Перестрахование','На каждом договоре перестраховщик возмещает слой от 100000 до 500000. Цена покрытия — 1.25 средней выплаты слоя на год экспозиции обучения. Верните суммарный удержанный убыток теста плюс цену покрытия теста, делённые на сумму прогнозов.', 'layer = lambda s:(s-100000).clip(0,400000)\nprice = 1.25*layer(a.loss).sum()/a.exposure.sum()\nresult = (b.loss.sum()-layer(b.loss).sum()+price*b.exposure.sum())/b.pred.sum()',3],
    ['Концентрация','Разделите тест на пять равных по возможности частей (np.array_split) по возрастанию прогноза на год, ничья — меньший policy_id. Посчитайте сумму положительных дефицитов частей (убытки минус прогноз, минимум ноль), разделите на сумму прогнозов.', 'v = b.assign(rate=b.pred/b.exposure).sort_values(["rate","policy_id"])\nresult = sum(max(0,(v.loss-v.pred).iloc[ix].sum()) for ix in np.array_split(np.arange(len(v)),5))/b.pred.sum()',3],
    ['Устойчивость оценки','Поочерёдно исключите каждый регион из теста, для остальных посчитайте отношение суммарного убытка к прогнозу. Верните jackknife-ошибку: корень из (k−1)/k × суммы квадратов отклонений от среднего этих k оценок.', 'vals = []\nfor region in b.region.unique():\n    sub = b[b.region!=region]\n    vals.append(sub.loss.sum()/sub.pred.sum())\nv = np.array(vals)\nresult = np.sqrt((len(v)-1)/len(v)*((v-v.mean())**2).sum())',3]
  ];
  workshop('ins3','Лаборатория тарифных решений',
    'Сложите incurred по договору, сохраните все договоры, без убытков — ноль. Последний год начала договоров оставьте для теста. Используйте заданную модель и сдайте result. Это ретроспективный учебный портфель без поправки на незрелость.',
    ['ins_policies','ins_claims'],'loss = ins_claims.groupby("policy_id").incurred.sum()\nd = ins_policies.join(loss.rename("loss"),on="policy_id").fillna({"loss":0})',pricingModels,pricingAudits);
  const metrics = [
    ['Конверсия','Используйте converted.','d["metric"] = d.converted'],
    ['Выручка','Используйте revenue на пользователя, включая нули.','d["metric"] = d.revenue'],
    ['Устойчивая выручка','Обрежьте revenue сверху по 95-му процентилю группы A, включая нули. Процентиль линейный, порог общий и фиксирован во всех дальнейших расчётах.','cap = d.loc[d.grp=="A","revenue"].quantile(.95)\nd["metric"] = d.revenue.clip(upper=cap)'],
    ['Маржинальный доход','Определите доход пользователя как 0.3 × revenue минус 120 × converted.','d["metric"] = .3*d.revenue-120*d.converted']
  ].map(([name,spec,code])=>[name,spec,code+'\na = d[d.grp=="A"]\nb = d[d.grp=="B"]']);
  const analyses = [
    ['Доверительная граница','Верните нижнюю границу нормального 95% интервала разности B−A. Используйте выборочные дисперсии.', 'result = b.metric.mean()-a.metric.mean()-1.96*np.sqrt(a.metric.var()/len(a)+b.metric.var()/len(b))',2],
    ['Риск снижения','Для нормальной аппроксимации оценки B−A найдите площадь ниже нуля. Используйте выборочные дисперсии групп.', 'from math import erfc,sqrt\nz = (b.metric.mean()-a.metric.mean())/np.sqrt(a.metric.var()/len(a)+b.metric.var()/len(b))\nresult = .5*erfc(z/sqrt(2))',2],
    ['Неоднородность эффекта','Разделите пользователей по общей медиане pre_revenue (строго выше или остальные). Посчитайте эффект B−A в обоих сегментах. Верните нижнюю 95% границу для разности эффектов верхний минус нижний, считая четыре средних независимыми.', 'g = d.groupby([d.pre_revenue>d.pre_revenue.median(),"grp"]).metric.agg(["mean","var","size"])\ne = g["mean"].unstack()\nv = e.B-e.A\nresult = v.loc[True]-v.loc[False]-1.96*np.sqrt((g["var"]/g["size"]).sum())',3],
    ['Постстратификация','Разбейте общую выборку по pre_revenue на четыре квартиля (pd.qcut, duplicates="drop"). Используйте наблюдаемые доли страт как фиксированные веса. Верните верхнюю 95% границу взвешенного эффекта B−A.', 's = pd.qcut(d.pre_revenue,4,duplicates="drop")\ng = d.groupby([s,"grp"],observed=True).metric.agg(["mean","var","size"])\nw = s.value_counts(normalize=True)\ne = g["mean"].unstack()\nse2 = (g["var"]/g["size"]).unstack().sum(axis=1)\nresult = ((e.B-e.A)*w).sum()+1.96*np.sqrt((se2*w*w).sum())',3],
    ['CUPED по контролю','Оцените коэффициент CUPED только по A. Используя общий центр pre_revenue, вычислите скорректированную оценку B−A. Верните её нижнюю 95% границу, считая коэффициент фиксированным.', 'theta = a.metric.cov(a.pre_revenue)/a.pre_revenue.var()\ny = d.metric-theta*(d.pre_revenue-d.pre_revenue.mean())\nu,v = y[a.index],y[b.index]\nresult = v.mean()-u.mean()-1.96*np.sqrt(u.var()/len(u)+v.var()/len(v))',3],
    ['Стратифицированный бутстрап','Используйте default_rng(42). В каждой из 500 итераций сначала перевыберите с возвращением A, затем B (исходные размеры, исходный порядок строк). Верните 2.5-й процентиль средних разностей B−A.', 'rng = np.random.default_rng(42)\ne = []\nfor _ in range(500):\n    u = rng.choice(a.metric.to_numpy(),len(a)).mean()\n    v = rng.choice(b.metric.to_numpy(),len(b)).mean()\n    e.append(v-u)\nresult = np.quantile(e,.025)',3],
    ['Перестановочный тест','Нулевая гипотеза — обменимость меток после построения фиксированной метрики. Примените default_rng(42), 499 раз переставьте массив metric в исходном порядке. Первые len(a) значений назначайте A. Посчитайте двустороннее p с поправкой +1, допуск сравнения 1e−12.', 'rng = np.random.default_rng(42)\ne = abs(b.metric.mean()-a.metric.mean())\nk = 0\nfor _ in range(499):\n    v = rng.permutation(d.metric.to_numpy())\n    k += abs(v[len(a):].mean()-v[:len(a)].mean()) >= e-1e-12\nresult = (1+k)/500',3],
    ['Устойчивость по блокам','Разбейте участников по user_id modulo 10. Поочерёдно удалите один блок и вычислите разность B−A на остальных. Верните jackknife-ошибку этих десяти оценок.', 'v = []\nfor k in range(10):\n    m = d[d.user_id%10!=k].groupby("grp").metric.mean()\n    v.append(m.B-m.A)\nx = np.array(v)\nresult = np.sqrt(.9*((x-x.mean())**2).sum())',3]
  ];
  workshop('ab','Лаборатория решений по A/B-тесту','Постройте метрику на уровне пользователя по ab_test. Решите задачу оценки неопределённости на группах A и B. Численный ответ сохраните в result.', ['ab_test'],'d = ab_test.copy()',metrics,analyses);

})();

