// Задачи повышенной сложности (★★ и ★★★). Добавляются отдельным уроком в конец модулей,
// чтобы не сдвигать номера существующих задач.
(function () {
const { py, pyt, sql, ch, num } = TK;
const lv = (n, t) => Object.assign(t, { level: n });
const HARD_THEORY = md`
Задачи уровня **★★** требуют собрать решение из нескольких тем, **★★★** — уровень тестового задания: 30–60 минут, несколько шагов, ловушки в данных. Перед кодом запишите план: что является строкой результата, какие промежуточные таблицы нужны, как проверить ответ на здравый смысл. Подсказки открывайте только после 20 минут самостоятельной работы.
`;
const addHard = (modId, tasks, title = 'Задачи повышенной сложности', theory = HARD_THEORY) => {
  const m = COURSE.mods[modId];
  if (m) m.lessons.push({ title, theory, tasks });
};
window.addHard = addHard;
const IT = ['ins_policies', 'ins_claims', 'ins_payments'];

/* ---------------- Python ---------------- */
addHard('py2', [
  lv(3, pyt('Кэш с временем жизни', md`Напишите декоратор с параметрами ‹ttl_cache(ttl, clock)›: результат функции кэшируется по позиционным аргументам и считается свежим ‹ttl› секунд по часам ‹clock()› (функция без аргументов, возвращает текущее время в секундах). Устаревшее значение пересчитывается. У обёртки должны быть атрибуты ‹hits› и ‹misses› (число попаданий и промахов кэша) и метод ‹clear()›, очищающий кэш (счётчики не сбрасывать).`,
    md`import functools
def ttl_cache(ttl, clock):
    def deco(func):
        store = {}
        @functools.wraps(func)
        def wrapper(*args):
            now = clock()
            if args in store and now - store[args][1] < ttl:
                wrapper.hits += 1
                return store[args][0]
            wrapper.misses += 1
            val = func(*args)
            store[args] = (val, now)
            return val
        wrapper.hits = 0
        wrapper.misses = 0
        wrapper.clear = store.clear
        return wrapper
    return deco`,
    md`t = [0.0]
clock = lambda: t[0]
calls = []
@ttl_cache(10, clock)
def rate(cur):
    calls.append(cur)
    return {'USD': 92.5, 'EUR': 100.1}[cur] + len(calls)
a = rate('USD'); b = rate('USD')
assert a == b, 'Повторный вызов в пределах ttl должен брать значение из кэша'
assert (rate.hits, rate.misses) == (1, 1), f'hits/misses = {rate.hits}/{rate.misses}, ожидалось 1/1'
t[0] = 9.9; rate('USD'); assert rate.misses == 1, 'Через 9.9 c значение ещё свежее'
t[0] = 10.0; rate('USD'); assert rate.misses == 2, 'Через ровно ttl секунд значение устарело и должно пересчитаться'
rate('EUR'); assert rate.misses == 3, 'Разные аргументы кэшируются отдельно'
rate.clear(); rate('EUR'); assert rate.misses == 4, 'После clear() значение пересчитывается'
assert rate.__name__ == 'rate', 'Используйте functools.wraps'
assert len(calls) == 4, f'Функция вызвалась {len(calls)} раз, ожидалось 4'`)),
  lv(2, py('Сессии из кликов', md`В списке ‹clicks› — кортежи ‹(user_id, ts)›, ‹ts› в секундах, порядок произвольный. Сессия пользователя заканчивается, если до следующего клика прошло **больше** 1800 секунд. Постройте ‹sessions› — список кортежей ‹(user_id, start, end, n_clicks)›, отсортированный по ‹user_id›, затем по ‹start›.`,
    md`from itertools import groupby
sessions = []
for uid, grp in groupby(sorted(clicks), key=lambda x: x[0]):
    ts = [t for _, t in grp]
    start = prev = ts[0]; n = 1
    for t in ts[1:]:
        if t - prev > 1800:
            sessions.append((uid, start, prev, n))
            start, n = t, 0
        n += 1; prev = t
    sessions.append((uid, start, prev, n))`, ['sessions'], { setup: 'clicks = [(2, 100), (1, 50), (1, 900), (1, 2700), (1, 2701), (2, 2000), (1, 10000), (3, 5), (2, 4000), (1, 4501)]' })),
  lv(3, pyt('Конвейер с оператором |', md`Создайте класс ‹Step(func, name)› и класс ‹Pipeline›:
- ‹Step(f, 'a') | Step(g, 'b')› возвращает ‹Pipeline› из двух шагов; ‹pipeline | Step(...)› добавляет шаг в конец и возвращает **новый** конвейер (исходный не меняется);
- ‹pipeline.run(x)› последовательно применяет шаги и возвращает результат;
- ‹pipeline.log› после запуска — список строк вида ‹'имя: тип_результата'› (например ‹'clean: list'›);
- ‹len(pipeline)› — число шагов, ‹repr(pipeline)› — ‹'Pipeline(a -> b)'›.`,
    md`class Pipeline:
    def __init__(self, steps):
        self.steps = list(steps)
        self.log = []
    def __or__(self, other):
        return Pipeline(self.steps + [other])
    def __len__(self):
        return len(self.steps)
    def __repr__(self):
        return 'Pipeline(' + ' -> '.join(s.name for s in self.steps) + ')'
    def run(self, x):
        self.log = []
        for s in self.steps:
            x = s.func(x)
            self.log.append(f'{s.name}: {type(x).__name__}')
        return x

class Step:
    def __init__(self, func, name):
        self.func = func
        self.name = name
    def __or__(self, other):
        return Pipeline([self, other])`,
    md`clean = Step(lambda xs: [x for x in xs if x is not None], 'clean')
total = Step(sum, 'total')
fmt = Step(lambda v: f'{v:.1f}', 'fmt')
p = clean | total
q = p | fmt
assert isinstance(p, Pipeline), 'Step | Step должен вернуть Pipeline'
assert len(p) == 2 and len(q) == 3, 'p | step должен вернуть новый конвейер, не меняя p'
assert repr(q) == 'Pipeline(clean -> total -> fmt)', f'repr = {q!r}'
assert q.run([1, None, 2.5]) == '3.5', 'run() вернул не то'
assert q.log == ['clean: list', 'total: float', 'fmt: str'], f'log = {q.log}'`)),
  lv(2, py('Плоский JSON', md`Напишите рекурсивную функцию ‹flatten(obj, prefix='')›: словари раскрываются через точку, элементы списков — через индекс в квадратных скобках, пустые словари и списки сохраняются как есть. Пример: ‹{'a': {'b': 1, 'c': [10, {'d': 2}]}}› → ‹{'a.b': 1, 'a.c[0]': 10, 'a.c[1].d': 2}›.`,
    md`def flatten(obj, prefix=''):
    out = {}
    if isinstance(obj, dict) and obj:
        for k, v in obj.items():
            out.update(flatten(v, f'{prefix}.{k}' if prefix else str(k)))
    elif isinstance(obj, list) and obj:
        for i, v in enumerate(obj):
            out.update(flatten(v, f'{prefix}[{i}]'))
    else:
        out[prefix] = obj
    return out`, ["flatten({'a': {'b': 1, 'c': [10, {'d': 2}]}})", "flatten({'user': {'name': 'Ира', 'tags': [], 'geo': {}}, 'n': [1, [2, 3]]})", "flatten({'x': None})"])),
]);
addHard('pyfiles', [
  lv(3, py('Сборка выгрузок из разных систем', md`В папке ‹exports› лежат выгрузки заказов из трёх систем: разные разделители, кодировки (‹utf-8› или ‹cp1251›) и названия колонок (‹order_id›/‹№ заказа›, ‹amount›/‹Сумма›, ‹date›/‹Дата› в форматах ‹2025-07-01› или ‹01.07.2025›). Один заказ может встречаться в нескольких файлах — оставьте версию из файла с **наибольшим** номером в имени (‹part3› новее ‹part1›). Соберите ‹df› со столбцами ‹order_id› (int), ‹amount› (float), ‹date› (datetime64), отсортированный по ‹order_id›, индекс сброшен. Также сохраните ‹total› — сумму ‹amount›.`,
    md`from pathlib import Path
import re
parts = []
for p in sorted(Path('exports').glob('*.csv'), key=lambda p: int(re.search(r'(\d+)', p.stem).group(1))):
    raw = p.read_bytes()
    try:
        text = raw.decode('utf-8')
    except UnicodeDecodeError:
        text = raw.decode('cp1251')
    sep = ';' if text.splitlines()[0].count(';') > text.splitlines()[0].count(',') else ','
    d = pd.read_csv(io.StringIO(text), sep=sep, decimal=',' if sep == ';' else '.')
    d = d.rename(columns={'№ заказа': 'order_id', 'Сумма': 'amount', 'Дата': 'date'})
    d['date'] = pd.to_datetime(d['date'], format='mixed', dayfirst=True)
    d['part'] = int(re.search(r'(\d+)', p.stem).group(1))
    parts.append(d[['order_id', 'amount', 'date', 'part']])
df = (pd.concat(parts).sort_values(['order_id', 'part']).drop_duplicates('order_id', keep='last')
        .drop(columns='part').astype({'order_id': int, 'amount': float}).sort_values('order_id').reset_index(drop=True))
total = df['amount'].sum()`, ['df', 'total'], {
      pkgs: ['pandas'], setup: md`import io
from pathlib import Path
Path('exports').mkdir(exist_ok=True)
Path('exports/part1.csv').write_text('order_id,amount,date\n1,100.5,2025-07-01\n2,200,2025-07-02\n3,50,2025-07-02\n', encoding='utf-8')
Path('exports/part2.csv').write_bytes('№ заказа;Сумма;Дата\n2;210,75;02.07.2025\n4;999,9;03.07.2025\n'.encode('cp1251'))
Path('exports/part3.csv').write_text('№ заказа;Сумма;Дата\n3;55,5;02.07.2025\n5;10;04.07.2025\n', encoding='utf-8')`,
      hint: md`Порядок: прочитать байты → попробовать utf-8, иначе cp1251 → определить разделитель по первой строке → переименовать колонки → привести даты (‹format='mixed', dayfirst=True›) → склеить, отсортировать по номеру файла и оставить последнюю версию каждого заказа.` })),
  lv(2, py('Лог веб-сервера', md`Строки ‹access.log› имеют вид ‹IP - - [дата] "МЕТОД /путь?параметры HTTP/1.1" статус байты время_ответа_мс›. Постройте ‹by_status› — словарь статус (int) → число запросов и ‹p95› — словарь путь (без параметров) → 95-й перцентиль времени ответа (‹numpy.percentile›, метод по умолчанию), только для путей с хотя бы 5 запросами.`,
    md`import re
import numpy as np
from collections import defaultdict, Counter
pat = re.compile(r'"(\w+) ([^ ?"]+)[^"]*" (\d{3}) \d+ (\d+)')
by_status, times = Counter(), defaultdict(list)
for line in open('access.log', encoding='utf-8'):
    m = pat.search(line)
    if m:
        by_status[int(m.group(3))] += 1
        times[m.group(2)].append(int(m.group(4)))
by_status = dict(by_status)
p95 = {k: float(np.percentile(v, 95)) for k, v in times.items() if len(v) >= 5}`, ['by_status', 'p95'], {
      pkgs: ['numpy'], setup: md`import random
random.seed(11)
paths = ['/api/orders', '/api/cart', '/login', '/api/orders/5', '/favicon.ico']
with open('access.log', 'w', encoding='utf-8') as f:
    for i in range(300):
        p = random.choice(paths); q = '?page=' + str(i % 4) if random.random() < 0.3 else ''
        st = random.choices([200, 404, 500, 302], [80, 8, 4, 8])[0]
        f.write(f'10.0.0.{i % 50} - - [31/Jul/2025:12:{i % 60:02d}:00 +0300] "GET {p}{q} HTTP/1.1" {st} {random.randint(100, 5000)} {random.randint(5, 900)}\n')` })),
  lv(2, py('Рабочие часы между событиями', md`Напишите ‹work_hours(start, end)› — число рабочих часов (пн–пт, 9:00–18:00, без обеда) между двумя ‹datetime› (‹start <= end›), дробное, с точностью до минут. Это классическая метрика SLA поддержки.`,
    md`from datetime import datetime, timedelta, time
def work_hours(start, end):
    total = 0.0
    day = start.date()
    while day <= end.date():
        if day.weekday() < 5:
            a = max(start, datetime.combine(day, time(9)))
            b = min(end, datetime.combine(day, time(18)))
            if b > a:
                total += (b - a).total_seconds() / 3600
        day += timedelta(days=1)
    return total`, ['work_hours(datetime(2025, 7, 31, 17, 0), datetime(2025, 8, 4, 10, 30))', 'work_hours(datetime(2025, 8, 2, 10, 0), datetime(2025, 8, 3, 20, 0))', 'work_hours(datetime(2025, 7, 28, 8, 0), datetime(2025, 7, 28, 12, 15))', 'work_hours(datetime(2025, 7, 28, 19, 0), datetime(2025, 7, 29, 9, 30))'], { setup: 'from datetime import datetime' })),
]);

/* ---------------- pandas ---------------- */
addHard('pd', [
  lv(3, py('Путь до третьего заказа', md`Для каждого пользователя пронумеруйте его **доставленные** заказы по дате (при равенстве — по ‹order_id›) и посчитайте число дней от регистрации до 1-го, 2-го и 3-го заказа. Постройте ‹paths› — сводную таблицу: строки — канал (по алфавиту), столбцы — номер заказа ‹1, 2, 3›, значения — **медиана** дней. Пользователи без нужного по счёту заказа в соответствующий столбец не попадают.`,
    md`d = orders[orders.status == 'delivered'].sort_values(['user_id', 'order_date', 'order_id']).copy()
d['n'] = d.groupby('user_id').cumcount() + 1
d = d[d.n <= 3].merge(users[['user_id', 'reg_date', 'channel']], on='user_id')
d['days'] = (d.order_date - d.reg_date).dt.days
paths = d.pivot_table(index='channel', columns='n', values='days', aggfunc='median')`, ['paths'], { data: ['orders', 'users'] })),
  lv(3, py('Скользящий MAU', md`Для каждого дня июля 2025 посчитайте **скользящий 30-дневный MAU**: число уникальных пользователей с ‹app_open› за этот день и 29 предыдущих. ‹mau30› — Series с индексом-датами (‹datetime64›) июля по порядку. Подумайте, как сделать это без цикла по 31 дню с полным пересчётом (хотя он тоже засчитывается).`,
    md`opens = events[events.event == 'app_open'][['user_id', 'event_date']]
days = pd.date_range('2025-07-01', '2025-07-31')
mau30 = pd.Series({d: opens[(opens.event_date > d - pd.Timedelta(days=30)) & (opens.event_date <= d)].user_id.nunique() for d in days})`, ['mau30'], { data: ['events'] })),
  lv(2, py('Пары категорий в корзине', md`Для доставленных заказов найдите пары **категорий**, которые встречаются в одном заказе. Для каждой пары (категории в паре по алфавиту) посчитайте ‹support› — долю заказов, где есть обе категории, и ‹lift› = support(A, B) / (support(A) · support(B)). ‹pairs› — DataFrame со столбцами ‹a›, ‹b›, ‹support›, ‹lift›: 10 пар с наибольшим lift среди пар с support ≥ 0.02, по убыванию lift, индекс сброшен.`,
    md`from itertools import combinations
d = order_items.merge(orders[orders.status == 'delivered'][['order_id']], on='order_id').merge(products[['product_id', 'category']], on='product_id')
baskets = d.groupby('order_id').category.apply(lambda s: sorted(set(s)))
n = len(baskets)
single = baskets.explode().value_counts() / n
rows = {}
for cats in baskets:
    for a, b in combinations(cats, 2):
        rows[(a, b)] = rows.get((a, b), 0) + 1
pairs = pd.DataFrame([(a, b, c / n) for (a, b), c in rows.items()], columns=['a', 'b', 'support'])
pairs['lift'] = pairs.support / (pairs.a.map(single) * pairs.b.map(single))
pairs = pairs[pairs.support >= 0.02].sort_values('lift', ascending=False).head(10).reset_index(drop=True)`, ['pairs'], { data: ['orders', 'order_items', 'products'] })),
  lv(3, py('Когортный LTV', md`Постройте матрицу накопленного LTV: строки — месяц регистрации (‹'2025-01'›…), столбцы — месяц жизни 0, 1, 2…, значения — **накопленная** выручка доставленных заказов на одного зарегистрированного пользователя когорты к концу этого месяца жизни. Клетки будущего (месяц жизни, который ещё не наступил к июлю 2025) должны быть NaN, а не повторять последнее значение. Результат — ‹ltv›.`,
    md`u = users.assign(cohort=users.reg_date.dt.to_period('M'))
d = orders[orders.status == 'delivered'].merge(u[['user_id', 'cohort']], on='user_id')
d['m'] = (d.order_date.dt.to_period('M') - d.cohort).apply(lambda x: x.n)
rev = d.pivot_table(index='cohort', columns='m', values='amount', aggfunc='sum').fillna(0)
size = u.groupby('cohort').size()
ltv = rev.cumsum(axis=1).div(size, axis=0)
last = pd.Period('2025-07', 'M')
for c in ltv.index:
    for m in ltv.columns:
        if (c + m) > last:
            ltv.loc[c, m] = np.nan
ltv.index = ltv.index.astype(str)`, ['ltv'], { data: ['orders', 'users'], hint: md`Сначала выручка по (когорта, месяц жизни), затем ‹cumsum(axis=1)›, деление на размер когорты из ‹users›, и только потом маска будущих клеток.` })),
  lv(2, py('Classic и rolling retention', md`Для каждого канала посчитайте долю пользователей, у которых есть ‹app_open›: ровно на 7-й день после регистрации (‹ret_classic›) и на 7-й день **или позже** (‹ret_rolling›). Учитывайте только пользователей, зарегистрированных не позже 2025-06-30. ‹ret› — DataFrame с индексом ‹channel› (по алфавиту) и двумя этими столбцами.`,
    md`u = users[users.reg_date <= '2025-06-30'][['user_id', 'reg_date', 'channel']]
e = events[events.event == 'app_open'].merge(u, on='user_id')
e['d'] = (e.event_date - e.reg_date).dt.days
classic = set(e.loc[e.d == 7, 'user_id']); rolling = set(e.loc[e.d >= 7, 'user_id'])
ret = u.assign(ret_classic=u.user_id.isin(classic), ret_rolling=u.user_id.isin(rolling)).groupby('channel')[['ret_classic', 'ret_rolling']].mean()`, ['ret'], { data: ['users', 'events'] })),
  lv(3, py('Самые длинные серии', md`Найдите для каждого пользователя самую длинную серию дней подряд с ‹app_open›. ‹top_streaks› — Series: индекс ‹user_id›, значение — длина серии; 10 пользователей с самой длинной серией, при равенстве — с меньшим ‹user_id›.`,
    md`o = events[events.event == 'app_open'][['user_id', 'event_date']].drop_duplicates().sort_values(['user_id', 'event_date'])
o['grp'] = (o.event_date - pd.to_timedelta(o.groupby('user_id').cumcount(), unit='D'))
s = o.groupby(['user_id', 'grp']).size().groupby('user_id').max()
top_streaks = s.reset_index().sort_values([0, 'user_id'], ascending=[False, True]).head(10).set_index('user_id')[0]
top_streaks.name = None`, ['top_streaks'], { data: ['events'], hint: md`Приём «дата минус номер строки» из SQL работает и в pandas: ‹event_date − cumcount() дней› одинаково для дней одной серии.` })),
]);

/* ---------------- SQL ---------------- */
addHard('sql', [
  lv(2, sql('Ни одной отмены', md`Сколько пользователей сделали **не меньше 3** заказов и **ни один** их заказ не был отменён? Одно число.`,
    md`SELECT COUNT(*) AS users_cnt FROM (
    SELECT user_id FROM orders GROUP BY user_id
    HAVING COUNT(*) >= 3 AND SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) = 0
) t;`)),
  lv(2, sql('Категории в корзинах', md`Для каждой категории посчитайте: число уникальных покупателей (доставленные заказы), число заказов, где есть товар категории, и среднее число **позиций этой категории** в таких заказах (2 знака). Столбцы: ‹category›, ‹buyers›, ‹orders_cnt›, ‹avg_positions›. Сортировка по ‹buyers› по убыванию, затем по категории.`,
    md`SELECT p.category, COUNT(DISTINCT o.user_id) AS buyers, COUNT(DISTINCT o.order_id) AS orders_cnt,
       ROUND(1.0 * COUNT(*) / COUNT(DISTINCT o.order_id), 2) AS avg_positions
FROM order_items oi
JOIN orders o ON o.order_id = oi.order_id AND o.status = 'delivered'
JOIN products p ON p.product_id = oi.product_id
GROUP BY p.category
ORDER BY buyers DESC, p.category;`, true)),
  lv(2, sql('Уснувшие товары', md`Товары, у которых последняя доставленная продажа была раньше 2025-07-31.`,
    md`SELECT p.name, MAX(o.order_date) AS last_sale
FROM products p
JOIN order_items oi ON oi.product_id = p.product_id
JOIN orders o ON o.order_id = oi.order_id AND o.status = 'delivered'
GROUP BY p.product_id, p.name
HAVING MAX(o.order_date) < '2025-07-31'
ORDER BY last_sale, p.name;`, true, { text: md`Выведите товары, у которых **последняя** доставленная продажа была раньше 2025-07-31 (то есть «уснувшие» товары). Столбцы: ‹name›, ‹last_sale›. Сортировка по ‹last_sale›, затем по названию.` })),
]);
addHard('sql2', [
  lv(3, sql('Медиана без MEDIAN', md`В SQLite нет функции медианы. Посчитайте медиану суммы **доставленного** заказа по каждому городу с помощью оконных функций (для чётного числа заказов — среднее двух центральных). Столбцы: ‹city›, ‹median_amount› (2 знака). Сортировка по городу.`,
    md`WITH r AS (
    SELECT u.city, o.amount,
           ROW_NUMBER() OVER (PARTITION BY u.city ORDER BY o.amount) AS rn,
           COUNT(*) OVER (PARTITION BY u.city) AS n
    FROM orders o JOIN users u ON u.user_id = o.user_id
    WHERE o.status = 'delivered'
)
SELECT city, ROUND(AVG(amount), 2) AS median_amount
FROM r
WHERE rn IN ((n + 1) / 2, (n + 2) / 2)
GROUP BY city ORDER BY city;`, true, { hint: md`Пронумеруйте заказы внутри города и посчитайте их число окном. Центральные номера: ‹(n+1)/2› и ‹(n+2)/2› в целочисленном делении — при нечётном n они совпадают.` })),
  lv(3, sql('Скользящий MAU на SQL', md`Для каждого дня июля 2025 посчитайте скользящий 30-дневный MAU: число уникальных пользователей с ‹app_open› за этот день и 29 предыдущих. ‹COUNT(DISTINCT ...) OVER› в SQLite не работает — нужен другой приём. Столбцы: ‹day›, ‹mau30›. Сортировка по дню.`,
    md`WITH days AS (SELECT DISTINCT event_date AS day FROM events WHERE event_date BETWEEN '2025-07-01' AND '2025-07-31')
SELECT d.day, COUNT(DISTINCT e.user_id) AS mau30
FROM days d
JOIN events e ON e.event = 'app_open' AND e.event_date > date(d.day, '-30 day') AND e.event_date <= d.day
GROUP BY d.day ORDER BY d.day;`, true, { hint: md`Соедините календарь дней с событиями по условию диапазона дат и считайте ‹COUNT(DISTINCT user_id)› в группировке по дню.` })),
  lv(3, sql('Парето по клиентам', md`Какое **минимальное** число клиентов даёт не меньше 80% выручки доставленных заказов? Отсортируйте клиентов по убыванию выручки (при равенстве — по ‹user_id›) и найдите первую позицию, где накопленная доля ≥ 0.8. Одна строка: ‹clients› (это число), ‹share_of_buyers› — их доля среди всех покупателей (3 знака).`,
    md`WITH c AS (
    SELECT user_id, SUM(amount) AS rev FROM orders WHERE status = 'delivered' GROUP BY user_id
), r AS (
    SELECT user_id, rev,
           ROW_NUMBER() OVER (ORDER BY rev DESC, user_id) AS rn,
           SUM(rev) OVER (ORDER BY rev DESC, user_id) / SUM(rev) OVER () AS cum_share,
           COUNT(*) OVER () AS n
    FROM c
)
SELECT MIN(rn) AS clients, ROUND(1.0 * MIN(rn) / MAX(n), 3) AS share_of_buyers FROM r WHERE cum_share >= 0.8;`)),
  lv(3, sql('Ушедшие из июня', md`Для каждого канала: сколько пользователей были активны (‹app_open›) в июне 2025, сколько из них **не** были активны в июле, и доля ушедших (3 знака). Столбцы: ‹channel›, ‹june_active›, ‹churned›, ‹churn_rate›. Сортировка по ‹churn_rate› по убыванию.`,
    md`WITH jun AS (SELECT DISTINCT user_id FROM events WHERE event = 'app_open' AND event_date BETWEEN '2025-06-01' AND '2025-06-30'),
jul AS (SELECT DISTINCT user_id FROM events WHERE event = 'app_open' AND event_date BETWEEN '2025-07-01' AND '2025-07-31')
SELECT u.channel, COUNT(*) AS june_active,
       SUM(CASE WHEN jul.user_id IS NULL THEN 1 ELSE 0 END) AS churned,
       ROUND(AVG(CASE WHEN jul.user_id IS NULL THEN 1.0 ELSE 0 END), 3) AS churn_rate
FROM jun JOIN users u ON u.user_id = jun.user_id
LEFT JOIN jul ON jul.user_id = jun.user_id
GROUP BY u.channel ORDER BY churn_rate DESC;`, true)),
  lv(3, sql('До первой покупки', md`Для каждого канала посчитайте среди пользователей, сделавших хотя бы одну **покупку** (событие ‹purchase›): среднее число дней от регистрации до первой покупки (2 знака) и среднее число **дней с app_open до дня первой покупки, не включая его** (2 знака). Столбцы: ‹channel›, ‹buyers›, ‹avg_days›, ‹avg_opens_before›. Сортировка по каналу.`,
    md`WITH fp AS (SELECT user_id, MIN(event_date) AS first_purchase FROM events WHERE event = 'purchase' GROUP BY user_id),
ob AS (
    SELECT fp.user_id, COUNT(e.user_id) AS opens
    FROM fp LEFT JOIN events e ON e.user_id = fp.user_id AND e.event = 'app_open' AND e.event_date < fp.first_purchase
    GROUP BY fp.user_id
)
SELECT u.channel, COUNT(*) AS buyers,
       ROUND(AVG(julianday(fp.first_purchase) - julianday(u.reg_date)), 2) AS avg_days,
       ROUND(AVG(ob.opens), 2) AS avg_opens_before
FROM fp JOIN users u ON u.user_id = fp.user_id JOIN ob ON ob.user_id = fp.user_id
GROUP BY u.channel ORDER BY u.channel;`, true)),
  lv(2, sql('Новые покупатели по дням', md`Для каждого дня июля 2025 выведите число **новых** покупателей (первый доставленный заказ в этот день за всю историю) и их накопленное число с начала июля. Столбцы: ‹day›, ‹new_buyers›, ‹cum_new›. Только дни, когда были новые покупатели. Сортировка по дню.`,
    md`WITH f AS (SELECT user_id, MIN(order_date) AS day FROM orders WHERE status = 'delivered' GROUP BY user_id)
SELECT day, COUNT(*) AS new_buyers, SUM(COUNT(*)) OVER (ORDER BY day) AS cum_new
FROM f WHERE day BETWEEN '2025-07-01' AND '2025-07-31'
GROUP BY day ORDER BY day;`, true)),
  lv(3, sql('Три месяца подряд', md`Сколько пользователей делали доставленные заказы **три или более календарных месяца подряд** (например, март, апрель, май)? Одно число.`,
    md`WITH m AS (
    SELECT DISTINCT user_id,
           CAST(strftime('%Y', order_date) AS INT) * 12 + CAST(strftime('%m', order_date) AS INT) AS mi
    FROM orders WHERE status = 'delivered'
), g AS (
    SELECT user_id, mi - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY mi) AS grp FROM m
)
SELECT COUNT(DISTINCT user_id) AS users_cnt FROM (SELECT user_id, grp FROM g GROUP BY user_id, grp HAVING COUNT(*) >= 3) t;`, false, { hint: md`Переведите месяц в число ‹год·12 + месяц› и примените «gaps and islands»: число минус номер строки.` })),
  lv(3, sql('Доля выручки от постоянных', md`Назовём клиента **постоянным** в месяце M, если у него был доставленный заказ и в M, и в предыдущем месяце. Для каждого месяца с февраля по июль 2025 посчитайте выручку доставленных заказов, выручку от постоянных клиентов и её долю (3 знака). Столбцы: ‹month›, ‹revenue›, ‹loyal_revenue› (оба 2 знака), ‹loyal_share›. Сортировка по месяцу.`,
    md`WITH um AS (
    SELECT user_id, strftime('%Y-%m', order_date) AS month,
           CAST(strftime('%Y', order_date) AS INT) * 12 + CAST(strftime('%m', order_date) AS INT) AS mi,
           SUM(amount) AS rev
    FROM orders WHERE status = 'delivered' GROUP BY user_id, month
), f AS (
    SELECT a.month, a.rev, CASE WHEN b.user_id IS NOT NULL THEN a.rev ELSE 0 END AS loyal
    FROM um a LEFT JOIN um b ON b.user_id = a.user_id AND b.mi = a.mi - 1
)
SELECT month, ROUND(SUM(rev), 2) AS revenue, ROUND(SUM(loyal), 2) AS loyal_revenue, ROUND(SUM(loyal) / SUM(rev), 3) AS loyal_share
FROM f WHERE month >= '2025-02' GROUP BY month ORDER BY month;`, true)),
]);

/* ---------------- вероятности, статистика, A/B, метрики ---------------- */
addHard('prob', [
  lv(3, num('Коллекция наклеек', md`В каждом заказе случайно (равновероятно) лежит одна из 5 разных промо-наклеек. Сколько заказов в среднем нужно сделать, чтобы собрать все 5? 4 знака.`, 5 * (1 + 1 / 2 + 1 / 3 + 1 / 4 + 1 / 5), 0.00011, md`Задача о собирателе купонов: после k собранных новая попадётся с вероятностью (5−k)/5, ожидание ожидания 5/(5−k). Сумма: 5·(1 + 1/2 + 1/3 + 1/4 + 1/5) ≈ 11.4167.`)),
  lv(2, num('Два положительных теста', md`Распространённость болезни 1%. Тест выявляет 95% больных и даёт 4% ложных срабатываний у здоровых. Человек сдал тест **дважды** (результаты независимы при известном статусе), оба положительные. Какова вероятность болезни? 4 знака.`, (0.01 * 0.95 ** 2) / (0.01 * 0.95 ** 2 + 0.99 * 0.04 ** 2), 0.00011, md`P = 0.01·0.95² / (0.01·0.95² + 0.99·0.04²) ≈ 0.8507. Второй тест превращает апостериорную вероятность первого шага (≈ 0.193) в новую априорную.`)),
  lv(3, pyt('Подглядывание в A/A-тесте', md`Смоделируйте 2000 A/A-тестов (‹np.random.default_rng(0)›): в каждом 14 дней, каждый день в каждую группу приходит 500 пользователей с конверсией 0.1. После каждого дня считается z-тест накопленных конверсий (с объединённой долей), и тест «останавливается», если p < 0.05. Сохраните ‹fpr_peek› — долю тестов, остановленных хотя бы раз, и ‹fpr_final› — долю тестов, значимых по итогу 14-го дня.`,
    md`from scipy import stats
rng = np.random.default_rng(0)
a = rng.binomial(500, 0.1, size=(2000, 14)).cumsum(axis=1)
b = rng.binomial(500, 0.1, size=(2000, 14)).cumsum(axis=1)
n = 500 * np.arange(1, 15)
pa, pb = a / n, b / n
p = (a + b) / (2 * n)
z = (pb - pa) / np.sqrt(p * (1 - p) * 2 / n)
pv = 2 * stats.norm.sf(np.abs(z))
fpr_peek = float((pv < 0.05).any(axis=1).mean())
fpr_final = float((pv[:, -1] < 0.05).mean())`,
    md`assert 0.15 < float(fpr_peek) < 0.32, f'fpr_peek = {fpr_peek}: при ежедневной проверке доля ложных остановок должна быть около 0.2–0.25'
assert 0.03 < float(fpr_final) < 0.075, f'fpr_final = {fpr_final}: при одной проверке в конце доля должна быть около 0.05'`, { pkgs: ['scipy'] })),
]);
addHard('stat', [
  lv(3, pyt('Перестановочный тест', md`Проверьте гипотезу о равенстве средней выручки на пользователя в группах ‹ab_test› **перестановочным тестом**: 5000 перестановок меток групп (‹np.random.default_rng(1)›), статистика — разница средних B − A, двусторонний p-value = доля перестановок с |разницей| ≥ наблюдаемой. Сохраните ‹obs_diff› и ‹p_perm›.`,
    md`rng = np.random.default_rng(1)
y = ab_test.revenue.to_numpy(); g = (ab_test.grp == 'B').to_numpy()
obs_diff = y[g].mean() - y[~g].mean()
cnt = 0
for _ in range(5000):
    s = rng.permutation(g)
    cnt += abs(y[s].mean() - y[~s].mean()) >= abs(obs_diff)
p_perm = cnt / 5000`,
    md`from scipy import stats
d = ab_test; y = d.revenue; g = d.grp == 'B'
near(obs_diff, y[g].mean() - y[~g].mean(), 1e-9, 'obs_diff')
p_t = stats.ttest_ind(y[g], y[~g], equal_var=False).pvalue
assert abs(float(p_perm) - p_t) < 0.03, f'p_perm = {p_perm}: слишком далеко от p-value t-теста ({p_t:.3f}); проверьте, что перемешиваете метки групп и сравниваете модуль разницы'`, { data: ['ab_test'] })),
  lv(3, py('Дельта-метод для среднего чека', md`Средний чек — ratio-метрика: ‹R = ΣX / ΣY›, где для пользователя X — выручка, Y — число заказов. Возьмите доставленные заказы июля 2025, сгруппируйте по пользователям (‹X›, ‹Y›), разделите пользователей на группы ‹A› (чётный ‹user_id›) и ‹B› (нечётный). Посчитайте для каждой группы ‹R› и его дисперсию дельта-методом:
$$ Var(R) ≈ (1/n) · [ Var(X)/Ȳ² − 2·X̄·Cov(X,Y)/Ȳ³ + X̄²·Var(Y)/Ȳ⁴ ]
(выборочные дисперсии и ковариация с ‹ddof=1›, n — число пользователей). Сохраните ‹r_a›, ‹r_b›, ‹z› = (r_b − r_a) / √(Var_a + Var_b) и ‹p› — двусторонний p-value.`,
    md`from scipy import stats
d = orders[(orders.status == 'delivered') & (orders.order_date.dt.month == 7)]
u = d.groupby('user_id').agg(X=('amount', 'sum'), Y=('order_id', 'count')).reset_index()
def ratio_var(g):
    n = len(g); mx, my = g.X.mean(), g.Y.mean()
    c = np.cov(g.X, g.Y, ddof=1)
    return g.X.sum() / g.Y.sum(), (c[0, 0] / my**2 - 2 * mx * c[0, 1] / my**3 + mx**2 * c[1, 1] / my**4) / n
r_a, v_a = ratio_var(u[u.user_id % 2 == 0])
r_b, v_b = ratio_var(u[u.user_id % 2 == 1])
z = (r_b - r_a) / np.sqrt(v_a + v_b)
p = 2 * stats.norm.sf(abs(z))`, ['r_a', 'r_b', 'z', 'p'], { pkgs: ['scipy'], data: ['orders'], hint: md`Важно: наблюдение — пользователь, а не заказ. Обычный t-тест по заказам занижает дисперсию, потому что заказы одного пользователя зависимы.` })),
  lv(2, py('Бенджамини–Хохберг руками', md`Реализуйте процедуру Бенджамини–Хохберга без библиотек: ‹bh(pvals, q)› возвращает список булевых значений (отвергаем ли гипотезу) в исходном порядке. Правило: отсортировать p-value, найти наибольший ранг k с ‹p(k) ≤ k/m · q›, отвергнуть все гипотезы с рангом ≤ k.`,
    md`def bh(pvals, q):
    m = len(pvals)
    order = sorted(range(m), key=lambda i: pvals[i])
    k = 0
    for rank, i in enumerate(order, start=1):
        if pvals[i] <= rank / m * q:
            k = rank
    rej = [False] * m
    for rank, i in enumerate(order, start=1):
        if rank <= k:
            rej[i] = True
    return rej`, ['bh([0.01, 0.04, 0.03, 0.005, 0.2], 0.05)', 'bh([0.001, 0.008, 0.039, 0.041, 0.042, 0.06, 0.074, 0.205], 0.05)', 'bh([0.5, 0.6], 0.05)'])),
  lv(3, num('Мощность теста', md`Конверсия контроля 10%, ожидаемая в тесте 11%, в каждой группе по 5 000 пользователей, α = 0.05 (двусторонний). Найдите мощность z-теста (вероятность заметить эффект). Используйте ‹SE = √(p₁(1−p₁)/n + p₂(1−p₂)/n)› и приближение ‹мощность ≈ Φ(|p₂ − p₁|/SE − 1.96)›. 3 знака.`,
    G.r(G.normCdf(0.01 / Math.sqrt(0.09 / 5000 + 0.11 * 0.89 / 5000) - 1.96), 3), 0.0021, md`SE ≈ 0.00613, |δ|/SE ≈ 1.631, мощность ≈ Φ(−0.329) ≈ 0.371. Тест с такой выборкой почти наверняка «ничего не покажет», даже если эффект есть.`)),
]);
addHard('ab', [
  lv(3, py('Универсальный отчёт по тесту', md`Напишите функцию ‹ab_report(df, metric, n_boot=2000, seed=0)› для данных вида ‹ab_test› (группы A и B в столбце ‹grp›). Она возвращает словарь:
- ‹mean_a›, ‹mean_b›, ‹uplift› (относительный, (B−A)/A);
- ‹p_ttest› — p-value t-теста Уэлча;
- ‹ci_low›, ‹ci_high› — 95% бутстрап-ДИ разницы средних B − A: ‹rng = np.random.default_rng(seed)›, в каждой итерации сначала выборка с возвращением из A (‹rng.choice(a, len(a))›), потом из B;
- ‹srm_p› — p-value χ² согласия для размеров групп при плане 50/50.

Сохраните ‹rep_conv = ab_report(ab_test, 'converted')› и ‹rep_rev = ab_report(ab_test, 'revenue')›.`,
    md`from scipy import stats
def ab_report(df, metric, n_boot=2000, seed=0):
    a = df.loc[df.grp == 'A', metric].to_numpy(); b = df.loc[df.grp == 'B', metric].to_numpy()
    rng = np.random.default_rng(seed)
    diffs = []
    for _ in range(n_boot):
        sa = rng.choice(a, len(a)); sb = rng.choice(b, len(b))
        diffs.append(sb.mean() - sa.mean())
    lo, hi = np.percentile(diffs, [2.5, 97.5])
    return {'mean_a': a.mean(), 'mean_b': b.mean(), 'uplift': (b.mean() - a.mean()) / a.mean(),
            'p_ttest': stats.ttest_ind(b, a, equal_var=False).pvalue, 'ci_low': lo, 'ci_high': hi,
            'srm_p': stats.chisquare([len(a), len(b)]).pvalue}
rep_conv = ab_report(ab_test, 'converted')
rep_rev = ab_report(ab_test, 'revenue')`, ['rep_conv', 'rep_rev'], { pkgs: ['scipy'], data: ['ab_test'] })),
  lv(3, py('CUPED и p-value', md`Сравните t-тест Уэлча по ‹revenue› до и после CUPED (ковариата ‹pre_revenue›, θ по всем данным: ‹np.cov(y, x)[0, 1] / np.var(x, ddof=1)›). Сохраните ‹p_raw›, ‹p_cuped›, ‹se_ratio› — отношение стандартной ошибки разницы средних после CUPED к стандартной ошибке до (‹√(s²_A/n_A + s²_B/n_B)›, ddof=1), и ‹n_equiv› — во сколько раз большая выборка понадобилась бы без CUPED для той же точности (‹1 / se_ratio²›).`,
    md`from scipy import stats
y, x, g = ab_test.revenue, ab_test.pre_revenue, ab_test.grp
theta = np.cov(y, x)[0, 1] / np.var(x, ddof=1)
yc = y - theta * (x - x.mean())
def se(v):
    a, b = v[g == 'A'], v[g == 'B']
    return np.sqrt(a.var(ddof=1) / len(a) + b.var(ddof=1) / len(b))
p_raw = stats.ttest_ind(y[g == 'B'], y[g == 'A'], equal_var=False).pvalue
p_cuped = stats.ttest_ind(yc[g == 'B'], yc[g == 'A'], equal_var=False).pvalue
se_ratio = se(yc) / se(y)
n_equiv = 1 / se_ratio ** 2`, ['p_raw', 'p_cuped', 'se_ratio', 'n_equiv'], { pkgs: ['scipy'], data: ['ab_test'] })),
  lv(2, py('SRM в трёх группах', md`Тест A/B/C планировался 30/30/40. Получили группы ‹counts = [10450, 10120, 13910]›. Посчитайте ‹p_srm› — p-value χ² согласия с ожидаемыми частотами по плану, и ‹worst› — индекс группы (0, 1 или 2) с наибольшим по модулю стандартизированным остатком ‹(obs − exp)/√exp›.`,
    md`from scipy import stats
counts = [10450, 10120, 13910]
n = sum(counts)
exp = [n * 0.3, n * 0.3, n * 0.4]
p_srm = stats.chisquare(counts, exp).pvalue
res = [(o - e) / e ** 0.5 for o, e in zip(counts, exp)]
worst = max(range(3), key=lambda i: abs(res[i]))`, ['p_srm', 'worst'], { pkgs: ['scipy'] })),
  lv(2, num('MDE с CUPED', md`Стандартное отклонение выручки на пользователя 1000 ₽, корреляция метрики с предпериодом ρ = 0.6, в каждой группе 4000 пользователей, α = 0.05, мощность 80%. Каким будет MDE (₽) **после** CUPED? Дисперсия после CUPED: ‹σ²(1 − ρ²)›. 2 знака.`, G.r((1.96 + 0.8416) * Math.sqrt(2 * 1000 ** 2 * (1 - 0.36) / 4000), 2), 0.0001, md`Без CUPED MDE = 2.8016·√(2·10⁶/4000) ≈ 62.64 ₽, с CUPED в √(1 − 0.36) = 0.8 раза меньше ≈ 50.11 ₽.`)),
  lv(3, ch('Парадокс в результатах', md`Тест нового онбординга: в целом конверсия B ниже A (4.8% против 5.1%), но и на iOS, и на Android конверсия B выше. Что проверить в первую очередь?`, ['Ошибку в расчёте конверсии', 'Баланс групп по платформам: при рандомизации доля Android в B оказалась выше — это SRM внутри сегментов или ошибка сплита', 'Ничего: верить общей цифре', 'Ничего: верить сегментам и катить'], 1, md`Это парадокс Симпсона. При корректной рандомизации состав групп по платформам совпадает и парадокса быть не должно. Значит, сплит сломан (например, B чаще показывали на Android) — результатам нельзя доверять, пока причина не найдена.`)),
]);
addHard('prod', [
  lv(3, py('Декомпозиция падения выручки', md`Сравните доставленную выручку июля и июня 2025 и разложите изменение на множители:
‹Выручка = Активные (app_open) × Конверсия в покупателя (покупатели / активные) × Частота (заказы / покупатели) × Средний чек›.
Для каждого фактора посчитайте его вклад в **логарифм** отношения выручки: ‹ln(F_июль / F_июнь)›; вклады в сумме дают ‹ln(Rev_июль / Rev_июнь)›. Сохраните ‹factors› — DataFrame с индексом ‹['active', 'conversion', 'frequency', 'aov']› и столбцами ‹june›, ‹july›, ‹log_contrib›, а также ‹total_log› — ‹ln› отношения выручки.`,
    md`def month_stats(m):
    act = events[(events.event == 'app_open') & (events.event_date.dt.month == m)].user_id.nunique()
    d = orders[(orders.status == 'delivered') & (orders.order_date.dt.month == m)]
    buyers = d.user_id.nunique()
    return {'active': act, 'conversion': buyers / act, 'frequency': len(d) / buyers, 'aov': d.amount.mean()}, d.amount.sum()
jun, rev6 = month_stats(6); jul, rev7 = month_stats(7)
factors = pd.DataFrame({'june': jun, 'july': jul}).loc[['active', 'conversion', 'frequency', 'aov']]
factors['log_contrib'] = np.log(factors.july / factors.june)
total_log = np.log(rev7 / rev6)`, ['factors', 'total_log'], { data: ['orders', 'events'], test: md`near(factors.log_contrib.sum(), total_log, 1e-9, 'Сумма вкладов должна равняться ln отношения выручки')` })),
  lv(3, py('Юнит-экономика каналов', md`Маркетинговые расходы на привлечение в январе–июне 2025: ‹spend = {'ads': 1_200_000, 'social': 450_000, 'referral': 150_000, 'organic': 0}›. Маржинальность 25% от выручки доставленных заказов. Для пользователей, зарегистрированных в январе–июне, посчитайте по каналам: ‹users›, ‹cac› (расходы / пользователи), ‹margin_per_user› — маржинальная прибыль на пользователя за всё время, ‹romi› — ‹(маржа − расходы) / расходы› (NaN для бесплатного канала). ‹ue› — DataFrame с индексом-каналом (по алфавиту) и этими 4 столбцами.`,
    md`spend = {'ads': 1_200_000, 'social': 450_000, 'referral': 150_000, 'organic': 0}
u = users[users.reg_date <= '2025-06-30']
rev = orders[orders.status == 'delivered'].groupby('user_id').amount.sum()
u = u.assign(margin=u.user_id.map(rev).fillna(0) * 0.25)
ue = u.groupby('channel').agg(users=('user_id', 'count'), margin=('margin', 'sum'))
ue['spend'] = pd.Series(spend)
ue['cac'] = ue.spend / ue.users
ue['margin_per_user'] = ue.margin / ue.users
ue['romi'] = (ue.margin - ue.spend) / ue.spend.replace(0, np.nan)
ue = ue[['users', 'cac', 'margin_per_user', 'romi']].sort_index()`, ['ue'], { data: ['orders', 'users'] })),
  lv(3, py('Mix-эффект среднего чека', md`Средний чек доставленных заказов изменился с июня на июль. Разложите изменение на **эффект структуры** (доли заказов по городам) и **эффект внутри городов**:
- ‹within = Σ w_июнь(c) · (AOV_июль(c) − AOV_июнь(c))›
- ‹mix = Σ (w_июль(c) − w_июнь(c)) · AOV_июль(c)›,
где ‹w(c)› — доля заказов города. Сохраните ‹aov_june›, ‹aov_july›, ‹within›, ‹mix› и проверьте, что ‹within + mix = aov_july − aov_june›.`,
    md`d = orders[(orders.status == 'delivered') & orders.order_date.dt.month.isin([6, 7])].merge(users[['user_id', 'city']], on='user_id')
d['m'] = d.order_date.dt.month
g = d.groupby(['m', 'city']).amount.agg(['mean', 'count'])
w6 = g.loc[6, 'count'] / g.loc[6, 'count'].sum(); w7 = g.loc[7, 'count'] / g.loc[7, 'count'].sum()
a6, a7 = g.loc[6, 'mean'], g.loc[7, 'mean']
aov_june, aov_july = d[d.m == 6].amount.mean(), d[d.m == 7].amount.mean()
within = float((w6 * (a7 - a6)).sum())
mix = float(((w7 - w6) * a7).sum())`, ['aov_june', 'aov_july', 'within', 'mix'], { data: ['orders', 'users'], test: md`near(within + mix, aov_july - aov_june, 1e-6, 'within + mix')` })),
]);
})();
