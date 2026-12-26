// The Advanced level. Same shape as course.js. NumPy, pandas, Matplotlib, seaborn, SciPy and scikit-learn are real,
// and fetched when a program uses them. Threads and asyncio run on a clock that jumps, see python.js.
const TEMPS = "day,city,temp,rain\n2026-01-05,Oslo,-4,0\n2026-01-05,Lima,24,0\n2026-02-05,Oslo,-2,6\n2026-02-05,Lima,25,1\n2026-03-05,Oslo,3,4\n2026-03-05,Lima,24,0\n2026-04-05,Oslo,8,9\n2026-04-05,Lima,22,2\n";

// Made-up data with a real pattern in it. The same numbers every time.
const noise = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(42);
const rows = (n, make) => Array.from({ length: n }, (_, i) => make(i, (a, b) => a + (b - a) * noise())).join("\n") + "\n";
const FLATS = "size,age,km,price\n" + rows(80, (i, r) => { const s = Math.round(r(28, 140)), a = Math.round(r(0, 70)), k = +r(.5, 15).toFixed(1); return [s, a, k, Math.round(60 + 3.4 * s - .9 * a - 7 * k + r(-22, 22))].join(); });
const LOANS = "id,income,amount,years_at_job,reminders_sent,paid_back\n" + rows(160, (i, r) => { const w = Math.round(r(15, 90)), a = Math.round(r(1, 60)), j = Math.round(r(0, 20)), ok = w * .9 - a + j * 1.5 + r(-18, 18) > 14; return [i + 1, w, a, j, ok ? 0 : Math.round(r(1, 6)), ok ? 1 : 0].join(); });
const LAPTOPS = "brand,age,memory,screen,price\n" + rows(120, (i, r) => { const b = ["Nord", "Sol", "Apex"][Math.floor(r(0, 3))], a = Math.floor(r(0, 8)), m = [8, 16, 32][Math.floor(r(0, 3))], z = Math.floor(r(13, 17)); return [b, a, m, z, Math.max(20, Math.round({ Nord: 520, Sol: 400, Apex: 700 }[b] - 62 * a + 9 * m + 12 * (z - 13) + r(-35, 35)))].join(); });

const LEVEL4 = [
{
  id: "arrays", title: "NumPy arrays", short: "Calculate with a million numbers at once", badge: "Number cruncher",
  text: [
    "A Python list can hold anything, and pays for that with speed. A NumPy array holds numbers of one kind, packed side by side. You calculate with the whole array at once: `prices * 1.2` changes every price, without a loop. Behind nearly every data and AI library sits NumPy.",
    "A comparison gives an array of true and false, called a mask, and you can use it to pick: `prices[prices > 10]`. Arrays can have more dimensions. A table has two, and its `shape` is `(rows, columns)`. With `axis=0` you go down the rows, so `table.mean(axis=0)` gives one result for each column. With `axis=1` you get one for each row.",
    "Shapes that differ can still work together. NumPy stretches the smaller one, which is called broadcasting: a table of 3 by 4 minus a row of 4 subtracts that row everywhere. When something fails, print the shapes first."
  ],
  example: R`import numpy as np

marks = np.array([[7, 9, 8],
                  [5, 6, 10],
                  [8, 8, 9]])

print(marks.shape, marks.dtype)
print("Per test:   ", marks.mean(axis=0))
print("Per student:", marks.mean(axis=1))
print("Above 7:    ", marks[marks > 7])
print(marks - marks.mean(axis=0))

print(np.arange(0, 1, 0.25), np.linspace(0, 1, 5))`,
  note: "The last table shows how far each mark is from the average of its test. A table of 3 by 3 minus a row of 3: that is broadcasting. Change `axis=0` to `axis=1` in that line. It still runs, but now the result is wrong. Why?",
  exercises: [
    { id: "arrays-1", title: "Clean up a sensor",
      task: "A sensor gives an array of temperatures. Write `clean(values)`, which returns a new array where every value below -50 or above 60 is replaced by the average of the good ones. Then `normal(values)` returns the values shifted and scaled, so that the average is 0 and the standard deviation is 1. Use no loops.",
      starter: R`import numpy as np


def clean(values):
    pass


def normal(values):
    pass


if __name__ == "__main__":
    raw = np.array([20.0, 22.0, 999.0, 21.0, -273.0])
    print(clean(raw))
    print(normal(clean(raw)))
`,
      solution: R`import numpy as np


def clean(values):
    good = (values >= -50) & (values <= 60)
    return np.where(good, values, values[good].mean())


def normal(values):
    return (values - values.mean()) / values.std()


if __name__ == "__main__":
    raw = np.array([20.0, 22.0, 999.0, 21.0, -273.0])
    print(clean(raw))
    print(normal(clean(raw)))`,
      hint: "Masks are combined with `&` and `|`, and each comparison needs its own brackets. `np.where(mask, a, b)` takes from `a` where the mask is true, and otherwise from `b`.",
      checks: [
        ["Replaces what cannot be", R`import numpy as np
r = run(main=False)
got = r.call("clean", np.array([20.0, 22.0, 999.0, 21.0, -273.0])).value
assert got is not None and np.allclose(got, [20, 22, 21, 21, 21]), f"I got {got}."
got = r.call("clean", np.array([-50.0, 60.0, 61.0])).value
assert np.allclose(got, [-50, 60, 5]), f"-50 and 60 are still fine. I got {got}."`],
        ["Leaves the original alone", R`import numpy as np
v = np.array([1.0, 500.0]); run(main=False).call("clean", v)
assert v[1] == 500, "The array that was passed in has changed. Return a new one."`],
        ["Scales to average 0 and deviation 1", R`import numpy as np
got = run(main=False).call("normal", np.array([2.0, 4.0, 6.0, 8.0])).value
assert got is not None and abs(got.mean()) < 1e-9 and abs(got.std() - 1) < 1e-9 and got[3] > got[0], f"I got {got}."`],
        ["Without loops", R`import ast
assert not any(isinstance(n, (ast.For, ast.While, ast.comprehension)) for n in ast.walk(ast.parse(source))), "There is still a loop. Let NumPy do it."`]
      ] },
    { id: "arrays-2", title: "Rows and columns",
      task: "`sales` is a table with one row for each shop and one column for each month. Write `summary(sales)`. It returns a dictionary with `per_shop` and `per_month`, the totals as arrays, `best_shop`, the number of the row with the highest total, and `share`, a table of the same shape with each number as a part of its month's total.",
      starter: R`import numpy as np


def summary(sales):
    pass


if __name__ == "__main__":
    sales = np.array([[10, 20, 30],
                      [30, 20, 30]])
    for name, value in summary(sales).items():
        print(name, value, sep="\n")
`,
      solution: R`import numpy as np


def summary(sales):
    per_shop = sales.sum(axis=1)
    per_month = sales.sum(axis=0)
    return {
        "per_shop": per_shop,
        "per_month": per_month,
        "best_shop": int(per_shop.argmax()),
        "share": sales / per_month,
    }


if __name__ == "__main__":
    sales = np.array([[10, 20, 30],
                      [30, 20, 30]])
    for name, value in summary(sales).items():
        print(name, value, sep="\n")`,
      hint: "`axis=1` goes along a row, so it gives one total per shop. `argmax()` tells where the largest value is, and not how large. Dividing a table by a row works by broadcasting.",
      checks: [
        ["Totals in both directions", R`import numpy as np
got = run(main=False).call("summary", np.array([[1, 2, 3], [4, 5, 6]])).value
assert np.array_equal(got["per_shop"], [6, 15]), f"per_shop is {got['per_shop']}."
assert np.array_equal(got["per_month"], [5, 7, 9]), f"per_month is {got['per_month']}."`],
        ["The best shop", R`import numpy as np
got = run(main=False).call("summary", np.array([[1, 2], [9, 5], [4, 6]])).value["best_shop"]
assert got == 1, f"The second row has the most, so it should be 1. I got {got}."`],
        ["Shares of each month", R`import numpy as np
got = run(main=False).call("summary", np.array([[10, 20, 30], [30, 20, 30]])).value["share"]
assert np.allclose(got, [[.25, .5, .5], [.75, .5, .5]]), f"I got {got}."`]
      ] }
  ],
  quiz: [
    { q: "What does this print?", code: R`a = np.array([1, 2, 3])
print(a * 2)`, a: ["[1 2 3 1 2 3]", "[2 4 6]", "An error"], c: 1, why: "An array calculates with each number. A list would repeat itself." },
    { q: "A table has the shape `(100, 3)`. What is the shape of `table.mean(axis=0)`?", a: ["`(3,)`", "`(100,)`", "`(1,)`"], c: 0, why: "It goes down the 100 rows, and one average remains for each of the 3 columns." },
    { q: "Which line picks the values between 5 and 10?", a: ["`a[5 < a < 10]`", "`a[(a > 5) & (a < 10)]`", "`a[a > 5 and a < 10]`"], c: 1, why: "`and` wants a single true or false. `&` compares item by item, and needs the brackets." }
  ]
},
{
  id: "dataframes", title: "Tables with pandas", short: "A spreadsheet that you can program", badge: "Panda keeper",
  text: [
    "pandas is the tool that data people open first. A `DataFrame` is a table with names for its columns, and a `Series` is one column. `pd.read_csv(\"file.csv\")` turns a file into a table in one line. Then look before you calculate: `df.head()` shows the first rows, `df.info()` the types and gaps, and `df.describe()` the numbers in short.",
    "`df[\"temp\"]` is a column, and `df[[\"city\", \"temp\"]]` is a smaller table. A mask picks rows: `df[df[\"temp\"] > 20]`. With `.loc` you pick both at once: `df.loc[df[\"temp\"] > 20, \"city\"]`. New columns are made like this: `df[\"temp_f\"] = df[\"temp\"] * 9 / 5 + 32`.",
    "Calculations work on whole columns, as in NumPy. `df.sort_values(\"temp\", ascending=False)` sorts, and `df[\"city\"].value_counts()` counts. Most methods return a new table and leave the old one as it was, so keep the result."
  ],
  files: { "weather.csv": TEMPS },
  example: R`import pandas as pd

df = pd.read_csv("weather.csv", parse_dates=["day"])
print(df.head(3))
print(df.dtypes)

cold = df[df["temp"] < 5]
print("Cold days:", len(cold))
print(df.loc[df["rain"] > 3, ["day", "city", "rain"]])

df["temp_f"] = df["temp"] * 9 / 5 + 32
print(df.sort_values("temp_f", ascending=False).head(2))
print(df["city"].value_counts())`,
  note: "`parse_dates` turns the text in that column into real dates. The numbers on the left are the index: the name of each row. They stay with their row when you sort.",
  exercises: [
    { id: "dataframes-1", title: "Questions about films",
      files: { "films.csv": "title,year,minutes,rating,votes\nAlien,1979,117,8.5,980\nUp,2009,96,8.3,1100\nCats,2019,110,2.8,60\nHeat,1995,170,8.3,720\nSelma,2014,128,7.5,95\nHer,2013,126,8.0,680\n" },
      task: "Write three functions that take the table. `good_long(df)` returns the titles, as a list, of films with a rating of at least 8 that last more than 120 minutes. `add_hours(df)` returns a new table with an extra column `hours`, rounded to one decimal. `top(df, n)` returns the `n` best rated films with at least 100 votes, best first. With equal ratings, the one with more votes comes first.",
      starter: R`import pandas as pd


def good_long(df):
    pass


def add_hours(df):
    pass


def top(df, n):
    pass


if __name__ == "__main__":
    films = pd.read_csv("films.csv")
    print(good_long(films))
    print(add_hours(films))
    print(top(films, 3))
`,
      solution: R`import pandas as pd


def good_long(df):
    return df.loc[(df["rating"] >= 8) & (df["minutes"] > 120), "title"].tolist()


def add_hours(df):
    return df.assign(hours=(df["minutes"] / 60).round(1))


def top(df, n):
    known = df[df["votes"] >= 100]
    return known.sort_values(["rating", "votes"], ascending=False).head(n)


if __name__ == "__main__":
    films = pd.read_csv("films.csv")
    print(good_long(films))
    print(add_hours(films))
    print(top(films, 3))`,
      hint: "Two conditions need brackets and an `&`. `df.assign(hours=...)` returns a new table with the column added. `sort_values` takes a list of columns, and the second one settles a draw.",
      checks: [
        ["Finds good long films", R`import pandas as pd
got = run(main=False).call("good_long", pd.read_csv(folder + "/films.csv")).value
assert list(got) == ["Heat", "Her"], f"I got {got!r}."`],
        ["Adds hours to a new table", R`import pandas as pd
df = pd.DataFrame({"title": ["a", "b"], "minutes": [90, 100]})
got = run(main=False).call("add_hours", df).value
assert got is not None and got["hours"].tolist() == [1.5, 1.7], "For 90 and 100 minutes, hours should be 1.5 and 1.7."
assert "hours" not in df, "The original table has changed. Return a new one."`],
        ["Finds the top", R`import pandas as pd
got = run(main=False).call("top", pd.read_csv(folder + "/films.csv"), 3).value
assert got["title"].tolist() == ["Alien", "Up", "Heat"], f"I got {got['title'].tolist()}."
df = pd.DataFrame({"title": ["few", "many"], "rating": [9.9, 5.0], "votes": [99, 100]})
got = run(main=False).call("top", df, 5).value["title"].tolist()
assert got == ["many"], f"A film with 99 votes should not count. I got {got}."`]
      ] }
  ],
  quiz: [
    { q: "What is `df[\"price\"]`?", a: ["A list", "A Series, which is one column", "A table with one row"], c: 1, why: "With double brackets, `df[[\"price\"]]`, it would be a table with one column." },
    { q: "After `df.sort_values(\"age\")` on a line of its own, `df` is still unsorted. Why?", a: ["The method returns a new table", "The column has text in it", "You need to save the file"], c: 0, why: "Write `df = df.sort_values(\"age\")` to keep it." },
    { q: "What should you do first with a new file?", a: ["Calculate the average", "Look at `head()` and `info()`", "Draw a chart"], c: 1, why: "You will see gaps, odd types and wrong columns before they spoil your results." }
  ]
},
{
  id: "cleaning", title: "Cleaning messy data", short: "Where most of the work is", badge: "Mop and bucket",
  text: [
    "Real data is dirty. Prices come as text with a euro sign, one city is spelled in three ways, and some rows are there twice. People who work with data spend much of their time here. A clever model on dirty data gives a clever wrong answer.",
    "Missing values show up as `NaN` or `NaT`. Count them with `df.isna().sum()`. Then decide: `dropna(subset=[\"price\"])` removes those rows, and `fillna(0)` fills them. Think about what the gap means. No rain measured is not the same as no rain.",
    "`.str` works on a whole column of text: `df[\"city\"].str.strip().str.title()`. `pd.to_numeric(column, errors=\"coerce\")` turns text into numbers, and whatever it cannot read into `NaN`. `pd.to_datetime` does the same for dates. `drop_duplicates()` removes copies. Do it in code and never by hand, so that you can repeat it when the next file arrives."
  ],
  files: { "orders.csv": "order,city,price,day\n1, oslo,12.50,2026-01-03\n2,Oslo,n/a,2026-01-04\n2,Oslo,n/a,2026-01-04\n3,LIMA,8,2026-01-05\n4,Lima ,free,someday\n" },
  example: R`import pandas as pd

df = pd.read_csv("orders.csv")
print(df)
print(df.isna().sum())

df = df.drop_duplicates()
df["city"] = df["city"].str.strip().str.title()
df["price"] = pd.to_numeric(df["price"], errors="coerce")
df["day"] = pd.to_datetime(df["day"], errors="coerce")

print(df)
print(df.dtypes)
print("Average price:", df["price"].mean())`,
  note: "`read_csv` already understood `n/a` as a gap, but not `free`. The average leaves gaps out. Would it be right to count `free` as 0? That is your decision, not that of pandas.",
  exercises: [
    { id: "cleaning-1", title: "A list of members",
      files: { "members.csv": "name,email,joined,fee\n Ada Byron,ADA@mail.example,2026-01-04,€ 25\nSam Lee,sam@mail.example,2026-01-09,€ 30\nAda Byron,ada@mail.example ,2026-01-04,€ 25\nNoor,noor@mail.example,,\"€ 1,250\"\nKim,,2026-02-11,€ 25\nBo,bo@mail.example,2026-02-30,unknown\n" },
      task: "Write `clean(df)`, which returns a clean table. Emails and names have no spaces around them, and emails are lower case. Rows without an email are dropped. When an email appears twice, the first row stays. `joined` is a real date, and what is not a date becomes a gap. `fee` is a number: without the euro sign and the comma, and a gap when it cannot be read. The index counts from 0 again.",
      starter: R`import pandas as pd


def clean(df):
    df = df.copy()
    # one line for each problem
    return df


if __name__ == "__main__":
    members = clean(pd.read_csv("members.csv"))
    print(members)
    print(members.dtypes)
`,
      solution: R`import pandas as pd


def clean(df):
    df = df.copy()
    df["name"] = df["name"].str.strip()
    df["email"] = df["email"].str.strip().str.lower()
    df = df.dropna(subset=["email"]).drop_duplicates(subset=["email"])
    df["joined"] = pd.to_datetime(df["joined"], errors="coerce")
    df["fee"] = pd.to_numeric(df["fee"].str.replace("[€, ]", "", regex=True), errors="coerce")
    return df.reset_index(drop=True)


if __name__ == "__main__":
    members = clean(pd.read_csv("members.csv"))
    print(members)
    print(members.dtypes)`,
      hint: "The order matters: tidy the emails first, and only then look for duplicates. `.str.replace(\"[€, ]\", \"\", regex=True)` removes all three signs at once. `reset_index(drop=True)` numbers the rows again.",
      checks: [
        ["Tidy names and emails, each once", R`import pandas as pd
got = run(main=False).call("clean", pd.read_csv(folder + "/members.csv")).value
assert got["email"].tolist() == ["ada@mail.example", "sam@mail.example", "noor@mail.example", "bo@mail.example"], f"The emails are {got['email'].tolist()}."
assert got["name"].tolist() == ["Ada Byron", "Sam Lee", "Noor", "Bo"], f"The names are {got['name'].tolist()}."`],
        ["Real dates", R`import pandas as pd
got = run(main=False).call("clean", pd.read_csv(folder + "/members.csv")).value
assert "datetime" in str(got["joined"].dtype), f"joined has the type {got['joined'].dtype}."
assert got["joined"].isna().tolist() == [False, False, True, True], "Noor has no date, and 30 February does not exist. Both should be gaps, and the others not."`],
        ["Real numbers", R`import pandas as pd
got = run(main=False).call("clean", pd.read_csv(folder + "/members.csv")).value
assert got["fee"].dropna().tolist() == [25, 30, 1250], f"The fees are {got['fee'].tolist()}."
assert got["fee"].isna().sum() == 1, "The unknown fee should be a gap."`],
        ["A fresh index, and the original as it was", R`import pandas as pd
df = pd.read_csv(folder + "/members.csv"); keep = df.copy()
got = run(main=False).call("clean", df).value
assert got.index.tolist() == [0, 1, 2, 3], f"The index is {got.index.tolist()}."
assert df.equals(keep), "The table that was passed in has changed."`]
      ] }
  ],
  quiz: [
    { q: "A column of ages has gaps. Which is the worst way out?", a: ["Leave the rows out and say so", "Fill in 0", "Fill in the median and say so"], c: 1, why: "Nobody is 0 years old here. It pulls every average down, and nobody notices." },
    { q: "What does `errors=\"coerce\"` do?", a: ["Stops at the first bad value", "Turns what cannot be read into a gap", "Repairs typing mistakes"], c: 1, why: "Count the gaps before and after, or you will not notice how much was lost." },
    { q: "Why clean with code instead of in a spreadsheet by hand?", a: ["You can repeat it, and others can check it", "Spreadsheets cannot sort", "It is always less work"], c: 0, why: "Next month there is a new file. And the code shows exactly what you changed." }
  ]
},
{
  id: "grouping", title: "Grouping and joining", short: "From rows to answers", badge: "Sorter",
  text: [
    "Most questions have the word per in them: sales per month, marks per class. pandas answers them with `groupby`. It splits the table into groups, calculates for each group, and puts the results together: `df.groupby(\"city\")[\"temp\"].mean()`.",
    "With `.agg` you get several results, each with a name: `.agg(average=(\"temp\", \"mean\"), days=(\"temp\", \"size\"))`. The groups become the index. `reset_index()` turns them into a normal column. A `pivot_table` spreads the result over rows and columns, like in a spreadsheet.",
    "`merge` joins two tables, as `JOIN` does in SQL: `orders.merge(customers, on=\"customer_id\", how=\"left\")`. Always compare the number of rows before and after. If an id is in the second table twice, rows multiply without a word, and so does your income."
  ],
  files: { "weather.csv": TEMPS },
  example: R`import pandas as pd

df = pd.read_csv("weather.csv", parse_dates=["day"])

print(df.groupby("city")["temp"].mean())

per_city = df.groupby("city").agg(
    average=("temp", "mean"),
    wettest=("rain", "max"),
    days=("temp", "size"),
)
print(per_city)

df["month"] = df["day"].dt.month
print(df.pivot_table(index="month", columns="city", values="temp"))

countries = pd.DataFrame({"city": ["Oslo", "Lima"], "country": ["Norway", "Peru"]})
print(per_city.reset_index().merge(countries, on="city"))`,
  note: "`.dt` works on dates as `.str` does on text. Change `values=\"temp\"` to `values=\"rain\"`, and add `aggfunc=\"sum\"`.",
  exercises: [
    { id: "grouping-1", title: "Which product pays the bills?",
      files: {
        "sales.csv": "day,product_id,count\n2026-01-03,1,10\n2026-01-20,2,1\n2026-02-02,1,5\n2026-02-14,3,40\n2026-02-20,2,2\n2026-02-21,9,3\n",
        "products.csv": "product_id,name,price\n1,mug,9\n2,lamp,60\n3,pen,1.5\n4,rug,200\n"
      },
      task: "Write `income(sales, products)`. It returns a table with the columns `name`, `sold` and `income`, one row for each product that was sold, highest income first, with a fresh index. Sales of an unknown product are left out. Then `per_month(sales, products)` returns a Series with the total income for each month, where the index is the month as a number.",
      starter: R`import pandas as pd


def income(sales, products):
    pass


def per_month(sales, products):
    pass


if __name__ == "__main__":
    sales = pd.read_csv("sales.csv", parse_dates=["day"])
    products = pd.read_csv("products.csv")
    print(income(sales, products))
    print(per_month(sales, products))
`,
      solution: R`import pandas as pd


def with_income(sales, products):
    both = sales.merge(products, on="product_id")
    return both.assign(income=both["count"] * both["price"])


def income(sales, products):
    return (
        with_income(sales, products)
        .groupby("name")
        .agg(sold=("count", "sum"), income=("income", "sum"))
        .sort_values("income", ascending=False)
        .reset_index()
    )


def per_month(sales, products):
    both = with_income(sales, products)
    return both.groupby(both["day"].dt.month)["income"].sum()


if __name__ == "__main__":
    sales = pd.read_csv("sales.csv", parse_dates=["day"])
    products = pd.read_csv("products.csv")
    print(income(sales, products))
    print(per_month(sales, products))`,
      hint: "Merge first, on `product_id`. A plain merge keeps only what is in both tables, and that is what you want here. Then make a column `income`. Careful: `df.count` is a method, so write `df[\"count\"]` for the column. You can group by `df[\"day\"].dt.month` directly.",
      checks: [
        ["Income for each product", R`import pandas as pd
s, p = pd.read_csv(folder + "/sales.csv", parse_dates=["day"]), pd.read_csv(folder + "/products.csv")
got = run(main=False).call("income", s, p).value
assert list(got.columns) == ["name", "sold", "income"], f"The columns are {list(got.columns)}."
assert got.values.tolist() == [["lamp", 3, 180], ["mug", 15, 135], ["pen", 40, 60]], f"I got {got.values.tolist()}."
assert got.index.tolist() == [0, 1, 2], "The index should count from 0."`],
        ["Income for each month", R`import pandas as pd
s, p = pd.read_csv(folder + "/sales.csv", parse_dates=["day"]), pd.read_csv(folder + "/products.csv")
got = run(main=False).call("per_month", s, p).value
assert got.to_dict() == {1: 150, 2: 225}, f"I got {got.to_dict()}."`],
        ["Works with other data", R`import pandas as pd
s = pd.DataFrame({"day": pd.to_datetime(["2025-07-01", "2025-07-02"]), "product_id": [7, 8], "count": [1, 1]})
p = pd.DataFrame({"product_id": [7, 8], "name": ["a", "b"], "price": [5, 6]})
got = run(main=False).call("income", s, p).value["name"].tolist()
assert got == ["b", "a"], f"With b at 6 and a at 5, the order is {got}."`]
      ] }
  ],
  quiz: [
    { q: "What does `df.groupby(\"city\")[\"temp\"].max()` answer?", a: ["Which city is warmest", "The highest temperature per city", "The highest temperature of all"], c: 1, why: "One result for each group. Adding `.idxmax()` would name the warmest city." },
    { q: "Orders has 500 rows. After a merge with customers there are 520. What happened?", a: ["Some customers are in the table twice", "20 orders were added by mistake", "That is normal for a left join"], c: 0, why: "Each order matches every copy of its customer. Remove the duplicates first." },
    { q: "Which join keeps orders whose customer is unknown?", a: ["`how=\"inner\"`", "`how=\"left\"` with orders on the left", "Neither"], c: 1, why: "It keeps every order and leaves gaps where nothing matched." }
  ]
},
{
  id: "plots", title: "Charts with Matplotlib", short: "See what a table hides", badge: "Plotter",
  text: [
    "A chart shows in a second what a table hides: a jump, a trend, one value far from the rest. Matplotlib is the classic library for it, and many others build on top of it.",
    "Start with `fig, ax = plt.subplots()`. The figure is the sheet of paper, and `ax` is the chart on it. Then `ax.plot(x, y)` draws a line, `ax.bar(names, values)` bars, `ax.scatter(x, y)` dots, and `ax.hist(values, bins=20)` shows how values are spread. `ax.set_title`, `ax.set_xlabel` and `ax.set_ylabel` say what we are looking at. `plt.show()` shows it, and `fig.savefig(\"chart.png\")` saves it.",
    "`plt.subplots(1, 2)` gives two charts side by side, and `ax` is then an array. pandas can also draw by itself: `df.plot(ax=ax)`. Give several lines a `label` and call `ax.legend()`."
  ],
  files: { "weather.csv": TEMPS },
  example: R`import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("weather.csv", parse_dates=["day"])

fig, (left, right) = plt.subplots(1, 2, figsize=(9, 3.5))

for city, rows in df.groupby("city"):
    left.plot(rows["day"].dt.month, rows["temp"], marker="o", label=city)
left.set_title("Temperature")
left.set_xlabel("Month")
left.set_ylabel("Degrees")
left.legend()

rain = df.groupby("city")["rain"].sum()
right.bar(rain.index, rain.values, color=["#1f5fa8", "#c98a00"])
right.set_title("Rain, January to April")
right.set_ylabel("Millimetres")

fig.tight_layout()
plt.show()`,
  note: "Looping over a `groupby` gives you the name of each group and its rows. Swap `plot` for `scatter`, and take the `marker` out.",
  exercises: [
    { id: "plots-1", title: "Draw the year",
      task: "Write `draw(months, income, costs)`, which makes one chart and returns its `ax`. It has a line for `income` and one for `costs`, each with that word as its label, and a legend. The title is `Income and costs`, the labels of the axes are `Month` and `Euro`, and the vertical axis starts at 0.",
      starter: R`import matplotlib.pyplot as plt


def draw(months, income, costs):
    fig, ax = plt.subplots()
    return ax


draw([1, 2, 3, 4], [900, 1200, 1100, 1700], [800, 850, 1150, 900])
plt.show()
`,
      solution: R`import matplotlib.pyplot as plt


def draw(months, income, costs):
    fig, ax = plt.subplots()
    ax.plot(months, income, label="income")
    ax.plot(months, costs, label="costs")
    ax.set_title("Income and costs")
    ax.set_xlabel("Month")
    ax.set_ylabel("Euro")
    ax.set_ylim(bottom=0)
    ax.legend()
    return ax


draw([1, 2, 3, 4], [900, 1200, 1100, 1700], [800, 850, 1150, 900])
plt.show()`,
      hint: "Call `ax.plot` twice, each with a `label`. The legend only appears after `ax.legend()`. `ax.set_ylim(bottom=0)` fixes the bottom and leaves the top free.",
      checks: [
        ["Two lines with the right data", R`ax = run().call("draw", [1, 2], [5, 6], [3, 4]).value
assert ax is not None, "Return the ax."
lines = {l.get_label(): list(l.get_ydata()) for l in ax.get_lines()}
assert lines == {"income": [5, 6], "costs": [3, 4]}, f"The lines are {lines}."
assert list(ax.get_lines()[0].get_xdata()) == [1, 2], "The months should be on the horizontal axis."`],
        ["Title, labels and legend", R`ax = run().call("draw", [1, 2], [5, 6], [3, 4]).value
got = (ax.get_title(), ax.get_xlabel(), ax.get_ylabel())
assert got == ("Income and costs", "Month", "Euro"), f"They are {got}."
assert ax.get_legend(), "There is no legend. Call ax.legend()."`],
        ["Starts at zero", R`ax = run().call("draw", [1, 2], [500, 600], [300, 400]).value
assert ax.get_ylim()[0] == 0, f"The vertical axis starts at {ax.get_ylim()[0]:.0f}."
assert ax.get_ylim()[1] >= 600, "The top of the lines is cut off."`]
      ] }
  ],
  quiz: [
    { q: "Which chart shows how the ages of 1,000 people are spread?", a: ["A pie chart", "A histogram", "A line chart"], c: 1, why: "`ax.hist` counts how many people fall into each range of ages." },
    { q: "You want to see whether taller people weigh more. What do you draw?", a: ["A scatter plot", "Two bar charts", "A histogram"], c: 0, why: "One dot per person, with height on one axis and weight on the other. A pattern shows at once." },
    { q: "Your lines have labels, but no legend appears. What is missing?", a: ["`ax.legend()`", "`plt.title()`", "`fig.savefig()`"], c: 0, why: "Labels are only names. `legend()` draws the box." }
  ]
},
{
  id: "chart-design", title: "Charts that tell the truth", short: "Pick the right one, with seaborn", badge: "Honest artist",
  text: [
    "Start with the question. Comparing amounts? Bars. Change over time? A line. Two things that may belong together? A scatter plot. How values are spread? A histogram or a box plot. Then write the answer in the title: `Oslo gets three times the rain of Lima` beats `Rain by city`.",
    "Charts can lie without one wrong number. Bars that do not start at zero turn a small difference into a huge one. Two vertical axes can make anything look related. An average hides its spread, and hides whether it comes from five values or five thousand. Pick colours that also work for people who cannot tell red from green, and never let colour carry the message alone.",
    "seaborn sits on top of Matplotlib and understands tables. You name the columns, and it does the grouping: `sns.boxplot(df, x=\"city\", y=\"temp\")`. With `hue=\"city\"` it gives every city its colour. The result is a normal `ax`, so everything you know still works."
  ],
  files: { "weather.csv": TEMPS },
  example: R`import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

df = pd.read_csv("weather.csv")
scores = {"Ours": 82, "Theirs": 79}

fig, axes = plt.subplots(1, 3, figsize=(11, 3.5))
axes[0].bar(scores.keys(), scores.values())
axes[0].set_ylim(78, 83)
axes[0].set_title("We are far ahead!")

axes[1].bar(scores.keys(), scores.values())
axes[1].set_title("The same numbers")

sns.boxplot(df, x="city", y="temp", ax=axes[2])
axes[2].set_title("Lima hardly changes")
fig.tight_layout()
plt.show()`,
  note: "The first two charts show the same two numbers. The box plot shows the middle half of the values as a box, with a line at the median.",
  exercises: [
    { id: "chart-design-1", title: "Repair a dishonest chart",
      files: { "survey.csv": "product,score\nA,4.1\nA,3.9\nA,4.4\nA,4.0\nB,4.3\nB,4.2\nB,4.5\nB,4.6\nC,3.8\nC,4.9\nC,2.9\nC,4.8\n" },
      task: "This chart was made to sell product B. Repair it in `draw(df)`: a bar for the average score of each product, highest first, on an axis from 0 to 5. The title says which product is best and with how much, as in `B scores best, with 4.4 out of 5`. The label of the vertical axis is `Average score`. Return the `ax`.",
      starter: R`import matplotlib.pyplot as plt
import pandas as pd


def draw(df):
    fig, ax = plt.subplots()
    best = df.groupby("product")["score"].max()
    ax.bar(best.index, best.values, color="red")
    ax.set_ylim(4.3, 4.95)
    ax.set_title("AMAZING!!!")
    return ax


draw(pd.read_csv("survey.csv"))
plt.show()
`,
      solution: R`import matplotlib.pyplot as plt
import pandas as pd


def draw(df):
    fig, ax = plt.subplots()
    average = df.groupby("product")["score"].mean().sort_values(ascending=False)
    ax.bar(average.index, average.values, color="#1f5fa8")
    ax.set_ylim(0, 5)
    ax.set_ylabel("Average score")
    ax.set_title(f"{average.index[0]} scores best, with {average.iloc[0]:.1f} out of 5")
    return ax


draw(pd.read_csv("survey.csv"))
plt.show()`,
      hint: "`.mean()` instead of `.max()`, and then `.sort_values(ascending=False)`. After sorting, `average.index[0]` is the name of the best product and `average.iloc[0]` its score.",
      checks: [
        ["Averages, highest first", R`import pandas as pd
ax = run().call("draw", pd.read_csv(folder + "/survey.csv")).value
got = [round(p.get_height(), 2) for p in ax.patches]
assert got == [4.4, 4.1, 4.1], f"The bars are {got} high. The averages, sorted, are 4.4, 4.1 and 4.1."
names = [t.get_text() for t in ax.get_xticklabels()]
assert names[0] == "B", f"The names are {names}."`],
        ["An honest axis", R`import pandas as pd
ax = run().call("draw", pd.read_csv(folder + "/survey.csv")).value
assert ax.get_ylim() == (0, 5), f"The axis goes from {ax.get_ylim()[0]} to {ax.get_ylim()[1]}."
assert ax.get_ylabel() == "Average score", f"The label is {ax.get_ylabel()!r}."`],
        ["A title that comes from the data", R`import pandas as pd
r = run()
got = r.call("draw", pd.read_csv(folder + "/survey.csv")).value.get_title()
assert got == "B scores best, with 4.4 out of 5", f"The title is {got!r}."
got = r.call("draw", pd.DataFrame({"product": ["X", "Y"], "score": [2, 3.25]})).value.get_title()
assert got.startswith("Y scores best, with 3.2") or got.startswith("Y scores best, with 3.3"), f"With other data, the title is {got!r}."`]
      ] }
  ],
  quiz: [
    { q: "Which chart must start at zero?", a: ["A bar chart", "A line chart of temperatures", "A scatter plot"], c: 0, why: "We compare the length of bars. Cut the bottom off, and the lengths lie. Lines show change, so they may start elsewhere if you say so." },
    { q: "Ice cream sales and sunburns rise together. What does that tell you?", a: ["Ice cream causes sunburn", "Something else may drive both, such as sun", "The data is wrong"], c: 1, why: "Two things that move together need not cause each other." },
    { q: "Which title helps most?", a: ["Chart 3", "Sales by month", "Sales doubled after the new shop opened"], c: 2, why: "It says what to see. The chart is then the proof." }
  ]
},
{
  id: "data-story", project: true, title: "Data story", short: "Project: from a raw file to an answer", badge: "Storyteller",
  text: [
    "This is what the job looks like. Somebody hands you a file and a question: when should our bike rental have more people at work? You clean, group and draw, and then answer in one sentence.",
    "The file has the hour of each rental, what the weather was like, and how long people rode. It was typed in by hand, so expect the worst."
  ],
  steps: [
    "`load(filename)` reads the file and returns a clean table. `weather` is lower case without spaces, `minutes` is a number, and `start` a real date and time. Rows are dropped when they are copies, or when `start` or `minutes` is missing or cannot be read. Rides of 0 minutes or less, or of more than 24 hours, are mistakes too.",
    "`per_hour(df)` returns a Series with the number of rentals for every hour from 0 to 23, with 0 for hours without any.",
    "`busiest(df)` returns the hour with the most rentals. With a draw, the earliest one.",
    "`by_weather(df)` returns a table with the weather as index and the columns `rides` and `average`, the average minutes rounded to one decimal, most rides first.",
    "`draw(df)` makes one bar chart of the rentals per hour, with the title `Busiest at 17:00`, where the hour comes from the data, and returns the `ax`."
  ],
  exercises: [
    { id: "data-story-1", title: "Tell the story", points: 60,
      files: { "rides.csv": "start,weather,minutes\n2026-05-04 08:10,sunny,25\n2026-05-04 08:10,sunny,25\n2026-05-04 08:45,Sunny ,31\n2026-05-04 12:05,cloudy,18\n2026-05-04 17:15,sunny,44\n2026-05-04 17:40,SUNNY,52\n2026-05-05 08:20,rain,12\n2026-05-05 17:05,rain,9\n2026-05-05 17:55,cloudy,21\n2026-05-05 18:30,cloudy,-5\n2026-05-06 09:15,sunny,abc\nyesterday,sunny,30\n2026-05-06 17:20,sunny,99999\n2026-05-06 20:00,cloudy,27\n" },
      task: "Finish the five functions. Look inside the file first, and find all the traps.",
      starter: R`import matplotlib.pyplot as plt
import pandas as pd


def load(filename):
    pass


def per_hour(df):
    pass


def busiest(df):
    pass


def by_weather(df):
    pass


def draw(df):
    pass


if __name__ == "__main__":
    rides = load("rides.csv")
    print(len(rides), "good rides")
    print(by_weather(rides))
    draw(rides)
    plt.show()
`,
      solution: R`import matplotlib.pyplot as plt
import pandas as pd


def load(filename):
    df = pd.read_csv(filename)
    df["weather"] = df["weather"].str.strip().str.lower()
    df["minutes"] = pd.to_numeric(df["minutes"], errors="coerce")
    df["start"] = pd.to_datetime(df["start"], errors="coerce")
    df = df.dropna(subset=["start", "minutes"]).drop_duplicates()
    return df[(df["minutes"] > 0) & (df["minutes"] <= 24 * 60)].reset_index(drop=True)


def per_hour(df):
    return df["start"].dt.hour.value_counts().reindex(range(24), fill_value=0)


def busiest(df):
    return int(per_hour(df).idxmax())


def by_weather(df):
    table = df.groupby("weather").agg(rides=("minutes", "size"), average=("minutes", "mean"))
    return table.round({"average": 1}).sort_values("rides", ascending=False)


def draw(df):
    counts = per_hour(df)
    fig, ax = plt.subplots(figsize=(8, 3.5))
    ax.bar(counts.index, counts.values, color="#1f5fa8")
    ax.set_title(f"Busiest at {busiest(df)}:00")
    ax.set_xlabel("Hour of the day")
    ax.set_ylabel("Rentals")
    return ax


if __name__ == "__main__":
    rides = load("rides.csv")
    print(len(rides), "good rides")
    print(by_weather(rides))
    draw(rides)
    plt.show()`,
      hint: "`errors=\"coerce\"` in `to_numeric` and `to_datetime` turns nonsense into gaps, and `dropna` removes them. `value_counts()` skips hours without rentals. `.reindex(range(24), fill_value=0)` puts them back, in order. `idxmax()` returns the first highest one.",
      checks: [
        ["Loads only good rides", R`got = run(main=False).call("load", "rides.csv").value
assert got is not None and len(got) == 9, f"There should be 9 good rides. I got {0 if got is None else len(got)}."
assert sorted(got["weather"].unique()) == ["cloudy", "rain", "sunny"], f"The kinds of weather are {sorted(got['weather'].unique())}."
assert "datetime" in str(got["start"].dtype) and got["minutes"].sum() == 239, f"start has the type {got['start'].dtype}, and the minutes add up to {got['minutes'].sum()} instead of 239."`],
        ["Counts every hour", R`r = run(main=False); df = r.call("load", "rides.csv").value
got = r.call("per_hour", df).value
assert list(got.index) == list(range(24)), "There should be a number for every hour from 0 to 23, in order."
assert got[17] == 4 and got[8] == 3 and got[3] == 0, f"I counted {got[17]} at 17, {got[8]} at 8 and {got[3]} at 3. It should be 4, 3 and 0."
assert r.call("busiest", df).value == 17, "The busiest hour is 17."
assert r.call("busiest", df[df["start"].dt.hour != 17].iloc[2:]).value == 8, "With a draw between 8, 12 and 20, the earliest should win."`],
        ["Sums up the weather", R`r = run(main=False); got = r.call("by_weather", r.call("load", "rides.csv").value).value
assert list(got.columns) == ["rides", "average"], f"The columns are {list(got.columns)}."
assert got.loc["sunny"].tolist() == [4, 38], f"For sunny I got {got.loc['sunny'].tolist()}."
assert got["rides"].tolist() == [4, 3, 2], f"The rides are {got['rides'].tolist()}. Most rides should come first."`],
        ["Draws the answer", R`r = run(main=False); df = r.call("load", "rides.csv").value
ax = r.call("draw", df).value
assert len(ax.patches) == 24, f"There are {len(ax.patches)} bars. There should be one for each hour."
assert ax.get_title() == "Busiest at 17:00", f"The title is {ax.get_title()!r}."
got = r.call("draw", df[df["start"].dt.hour == 12]).value.get_title()
assert got == "Busiest at 12:00", f"With only rides at 12, the title is {got!r}."`]
      ] }
  ],
  extra: "Keep going: is nine rides enough to plan a rota? How many days would you want to see first? Real bike data is easy to find. Many cities publish theirs as CSV files."
},
{
  id: "web-data", title: "Collecting data from the web", short: "Scrape, check and store", badge: "Harvester",
  text: [
    "In the last level you walked through HTML by hand. Beautiful Soup does the walking for you. `soup.select(\"article h2 a\")` finds every link in a heading in an article, with the same selectors that style sheets use. `select_one` gives the first, or `None`. Then `tag.get_text(strip=True)` is the text, and `tag[\"href\"]` an attribute.",
    "Tables are even easier. `pd.read_html` reads every table on a page, if the page is simple. For the rest, collect a list of dictionaries and pass it to `pd.DataFrame`. Pages change without warning, so check what you get: a scraper that quietly returns nothing is worse than one that stops.",
    "Think of it as three steps: extract, transform, load. Keep them in separate functions. Then you can test the middle one without a network, and repeat it without asking the site again. And stay polite: read the rules of the site, wait between requests, and do not collect personal data just because you can."
  ],
  example: R`from bs4 import BeautifulSoup
import pandas as pd

html = """
<ul class="jobs">
  <li><a href="/jobs/1">Data analyst</a> <span class="pay">3,200</span></li>
  <li><a href="/jobs/2">Tester</a> <span class="pay">2,900</span></li>
  <li><a href="/jobs/3">Volunteer</a></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")
rows = []
for item in soup.select("ul.jobs li"):
    pay = item.select_one(".pay")
    rows.append({
        "title": item.a.get_text(strip=True),
        "link": item.a["href"],
        "pay": int(pay.get_text().replace(",", "")) if pay else None,
    })

print(pd.DataFrame(rows))`,
  note: "The third job has no pay. Without `if pay else None`, the scraper would crash there. Try it.",
  exercises: [
    { id: "web-data-1", title: "A price list",
      files: { "shop.html": R`<html><body>
<div class="promo"><h3>Sale!</h3><span class="price">€ 0.00</span></div>
<div class="product"><h3>Red <b>kettle</b></h3><span class="price">€ 34.50</span><span class="stock">12 in stock</span></div>
<div class="product"><h3>Toaster</h3><span class="price old">€ 40.00</span><span class="price">€ 29.99</span><span class="stock">sold out</span></div>
<div class="product"><h3>Gift card</h3><span class="stock">always there</span></div>
<div class="product"><h3>Mixer</h3><span class="price">€ 1,049.00</span><span class="stock">1 in stock</span></div>
</body></html>
` },
      task: "Write `extract(html)`, which returns a table with the columns `name`, `price` and `stock`, one row for each product. The price is a number. An old price does not count, and a product without a price has a gap there. The stock is a whole number, and 0 when the text holds none. When there are no products at all, raise a `ValueError`, because then the page has changed.",
      starter: R`import re

import pandas as pd
from bs4 import BeautifulSoup


def extract(html):
    soup = BeautifulSoup(html, "html.parser")
    rows = []
    return pd.DataFrame(rows)


if __name__ == "__main__":
    with open("shop.html", encoding="utf-8") as file:
        print(extract(file.read()))
`,
      solution: R`import re

import pandas as pd
from bs4 import BeautifulSoup


def extract(html):
    soup = BeautifulSoup(html, "html.parser")
    rows = []
    for product in soup.select(".product"):
        price = product.select_one(".price:not(.old)")
        stock = re.search(r"\d+", product.select_one(".stock").get_text())
        rows.append({
            "name": product.h3.get_text(),
            "price": float(re.sub(r"[^\d.]", "", price.get_text())) if price else None,
            "stock": int(stock.group()) if stock else 0,
        })
    if not rows:
        raise ValueError("no products found, has the page changed?")
    return pd.DataFrame(rows)


if __name__ == "__main__":
    with open("shop.html", encoding="utf-8") as file:
        print(extract(file.read()))`,
      hint: "The selector `.price:not(.old)` skips the old price. `re.sub(r\"[^\\d.]\", \"\", text)` keeps only digits and dots. For the stock, `re.search(r\"\\d+\", text)` finds a number or gives `None`.",
      checks: [
        ["Finds the products and their names", R`got = run(main=False).call("extract", read("shop.html")).value
assert got["name"].tolist() == ["Red kettle", "Toaster", "Gift card", "Mixer"], f"The names are {got['name'].tolist()}."`],
        ["Reads the prices", R`got = run(main=False).call("extract", read("shop.html")).value["price"]
assert got.dropna().tolist() == [34.5, 29.99, 1049], f"The prices are {got.tolist()}."
assert got.isna().tolist() == [False, False, True, False], "Only the gift card has no price."`],
        ["Reads the stock", R`got = run(main=False).call("extract", read("shop.html")).value["stock"].tolist()
assert got == [12, 0, 0, 1], f"The stock is {got}."`],
        ["Complains when the page has changed", R`f = run(main=False).vars["extract"]
try: f("<html><p>New design!</p></html>")
except ValueError: pass
else: raise AssertionError("A page without products should raise a ValueError.")`]
      ] }
  ],
  quiz: [
    { q: "What does `soup.select_one(\".price\")` return when nothing fits?", a: ["An empty string", "`None`", "An error"], c: 1, why: "The error comes one step later, when you ask `None` for its text. So check first." },
    { q: "Why keep fetching and reading apart?", a: ["You can test the reading with a saved page", "It uses less memory", "Beautiful Soup demands it"], c: 0, why: "And when your code has a bug, you do not have to bother the site again." },
    { q: "A site offers an API, and you could also scrape it. What do you choose?", a: ["The API", "Scraping, because it is faster", "Both at once"], c: 0, why: "It is meant for programs, and does not break when someone changes the design." }
  ]
},
{
  id: "chance", title: "Is it real or just luck?", short: "Statistics with SciPy", badge: "Sceptic",
  text: [
    "The new page sold 12 more items than the old one. Is it better, or was it luck? Small samples jump around, and our brains see patterns everywhere. Statistics is the habit of asking how surprising a result would be if nothing were going on.",
    "You can find out by brute force. If the two groups are the same, their labels mean nothing. So shuffle all the values, split them again, and see how large the difference is now. Do that thousands of times. The share of shuffles with a difference at least as large as yours is the p-value. A small one, often below 0.05, says that luck alone rarely does this.",
    "SciPy has ready-made tests, such as `stats.ttest_ind(a, b, equal_var=False)` for two averages. But a p-value does not tell you how large or important a difference is, so always look at the difference itself too. And whoever tests twenty things will find one that looks real by pure luck."
  ],
  example: R`import numpy as np
from scipy import stats

rng = np.random.default_rng(7)

print("Two groups from the same dice, five times:")
for _ in range(5):
    a, b = rng.integers(1, 7, 10), rng.integers(1, 7, 10)
    print(f"  {a.mean():.1f} and {b.mean():.1f}")

old = np.array([12, 15, 11, 14, 13, 16, 12, 14])
new = np.array([16, 14, 18, 17, 15, 19, 16, 17])
result = stats.ttest_ind(old, new, equal_var=False)
print(f"Difference {new.mean() - old.mean():.2f}, p = {result.pvalue:.4f}")

r = stats.pearsonr([1, 2, 3, 4, 5], [2, 4, 5, 4, 6])
print(f"Correlation {r.statistic:.2f}, p = {r.pvalue:.2f}")`,
  note: "The same dice give quite different averages with only ten throws. Change both tens to 1000, and see how they calm down.",
  exercises: [
    { id: "chance-1", title: "Shuffle and see",
      task: "Write `luck(a, b, rounds, rng)`, which returns the p-value found by shuffling. Put both arrays together. In each round, shuffle them with `rng.permutation`, take the first `len(a)` as the one group and the rest as the other, and compare their averages. Count the rounds where the difference, without its sign, is at least as large as the real one. Return that share.",
      starter: R`import numpy as np


def luck(a, b, rounds, rng):
    pass


if __name__ == "__main__":
    rng = np.random.default_rng(1)
    old = np.array([12, 15, 11, 14, 13, 16, 12, 14])
    new = np.array([16, 14, 18, 17, 15, 19, 16, 17])
    print("New page:", luck(old, new, 2000, rng))
    print("Same page:", luck(old, old[::-1], 2000, rng))
`,
      solution: R`import numpy as np


def luck(a, b, rounds, rng):
    everything = np.concatenate([a, b])
    real = abs(a.mean() - b.mean())
    count = 0
    for _ in range(rounds):
        mixed = rng.permutation(everything)
        difference = abs(mixed[: len(a)].mean() - mixed[len(a) :].mean())
        count += difference >= real - 1e-12
    return count / rounds


if __name__ == "__main__":
    rng = np.random.default_rng(1)
    old = np.array([12, 15, 11, 14, 13, 16, 12, 14])
    new = np.array([16, 14, 18, 17, 15, 19, 16, 17])
    print("New page:", luck(old, new, 2000, rng))
    print("Same page:", luck(old, old[::-1], 2000, rng))`,
      hint: "`np.concatenate([a, b])` joins them. `rng.permutation(x)` returns a shuffled copy. The groups can have different sizes, so split at `len(a)`. With decimals, two equal differences can differ by a hair, so compare with `>= real - 1e-12`.",
      checks: [
        ["Sees a clear difference", R`import numpy as np
got = run(main=False).call("luck", np.arange(10.), np.arange(10.) + 20, 500, np.random.default_rng(0)).value
assert got is not None and got < .01, f"For 0 to 9 against 20 to 29, I got {got}. Luck almost never does that."`],
        ["Sees when there is none", R`import numpy as np
r = run(main=False)
got = r.call("luck", np.array([1., 2, 3]), np.array([3., 2, 1]), 300, np.random.default_rng(0)).value
assert got == 1, f"Two equal averages: every shuffle is at least as far apart, so it should be 1. I got {got}."`],
        ["Comes close to the exact answer", R`import numpy as np
got = run(main=False).call("luck", np.array([1., 2, 3, 4]), np.array([4., 5, 6, 7, 8, 9]), 3000, np.random.default_rng(3)).value
assert .005 < got < .04, f"For these groups of 4 and 6, it should be near 0.02. I got {got}."
got = run(main=False).call("luck", np.array([9., 9, 1]), np.array([5., 5, 5]), 500, np.random.default_rng(3)).value
assert got > .5, f"For 9, 9, 1 against 5, 5, 5, I got {got}. Did you drop the sign of the difference?"`]
      ] },
    { id: "chance-2", title: "A verdict in words",
      task: "Write `verdict(a, b)` for two lists of numbers. With fewer than 5 values in either, return `too little data`. Otherwise do a t-test without assuming equal spread. When the p-value is 0.05 or more, return `could be luck`. Else return `b is higher by 2.5`, or `b is lower by 2.5`, with the difference of the averages in one decimal.",
      starter: R`from scipy import stats


def verdict(a, b):
    pass


if __name__ == "__main__":
    print(verdict([12, 15, 11, 14, 13, 16], [16, 14, 18, 17, 15, 19]))
    print(verdict([12, 15, 11, 14, 13, 16], [13, 15, 12, 14, 13, 16]))
    print(verdict([1, 2], [100, 200]))
`,
      solution: R`from statistics import mean

from scipy import stats


def verdict(a, b):
    if min(len(a), len(b)) < 5:
        return "too little data"
    if stats.ttest_ind(a, b, equal_var=False).pvalue >= 0.05:
        return "could be luck"
    difference = mean(b) - mean(a)
    return f"b is {'higher' if difference > 0 else 'lower'} by {abs(difference):.1f}"


if __name__ == "__main__":
    print(verdict([12, 15, 11, 14, 13, 16], [16, 14, 18, 17, 15, 19]))
    print(verdict([12, 15, 11, 14, 13, 16], [13, 15, 12, 14, 13, 16]))
    print(verdict([1, 2], [100, 200]))`,
      hint: "`stats.ttest_ind(a, b, equal_var=False).pvalue` is the number you need. `mean` from the module `statistics` works on lists.",
      checks: [
        ["Needs enough data", R`r = run(main=False)
for a, b in (([1, 2, 3, 4], [9] * 9), ([1] * 9, [])):
    got = r.call("verdict", a, b).value
    assert got == "too little data", f"With {len(a)} and {len(b)} values I got {got!r}."`],
        ["Stays careful", R`got = run(main=False).call("verdict", [1, 9, 5, 3, 7], [2, 10, 6, 4, 8]).value
assert got == "could be luck", f"I got {got!r}."`],
        ["Says how much, and in which direction", R`r = run(main=False)
a, b = [10, 11, 12, 10, 12, 11], [14, 13, 14, 13, 14, 13]
got = r.call("verdict", a, b).value, r.call("verdict", b, a).value
assert got == ("b is higher by 2.5", "b is lower by 2.5"), f"I got {got}."`]
      ] }
  ],
  quiz: [
    { q: "A test gives p = 0.03. What does it mean?", a: ["The idea is 97% certain to be true", "If nothing were going on, luck would do this about 3 times in 100", "The difference is 3%"], c: 1, why: "It says how surprising the data is without any effect. It is not the chance that you are right." },
    { q: "With a million visitors, a new button gives p = 0.001 and 0.01% more sales. What now?", a: ["Celebrate, it is significant", "Ask whether such a small gain is worth it", "Test until p is 0"], c: 1, why: "With enough data, tiny differences become certain. They stay tiny." },
    { q: "You test 40 ideas, and two have p below 0.05. What is likely?", a: ["Both work", "This may be pure luck, so test those two again", "The other 38 are proven useless"], c: 1, why: "Of 40 useless ideas, about two pass by chance. A second test tells them apart." }
  ]
},
{
  id: "first-model", title: "Learning from examples", short: "Predict a number with scikit-learn", badge: "Model builder",
  text: [
    "Until now you wrote the rules. In machine learning, the computer finds them in examples. Each example has features, what you know, and a target, what you want to predict. By habit the table of features is called `X` and the targets `y`. Predicting a number is called regression.",
    "All models in scikit-learn work the same way: `model.fit(X, y)` learns, and `model.predict(X_new)` guesses. `LinearRegression` draws the best straight line. It is simple, quick and easy to explain, so start there.",
    "Never judge a model on the examples it has learned from. `train_test_split` keeps some apart. On those, measure the mean absolute error: how far off a guess is on average. Then compare with a silly guess, such as always the average. A model that cannot beat that has learned nothing."
  ],
  files: { "flats.csv": FLATS },
  example: R`import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

flats = pd.read_csv("flats.csv")
print(flats.head(3))

X, y = flats[["size", "age", "km"]], flats["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)

model = LinearRegression().fit(X_train, y_train)
for name, weight in zip(X.columns, model.coef_):
    print(f"one more {name}: {weight:+.2f} thousand")

error = mean_absolute_error(y_test, model.predict(X_test))
silly = mean_absolute_error(y_test, [y_train.mean()] * len(y_test))
print(f"The model is off by {error:.0f} thousand, the average by {silly:.0f}")

new = pd.DataFrame({"size": [70], "age": [10], "km": [3]})
print("A flat of 70 square metres:", model.predict(new).round())`,
  note: "`random_state` makes the split the same every time, so that you can compare two runs. Take `size` out of the features, and see how much worse the guesses become.",
  exercises: [
    { id: "first-model-1", title: "Does the model beat a guess?",
      files: { "flats.csv": FLATS },
      task: "Write `compare(df, features)`. It learns `price` from the given list of columns, with a quarter of the rows kept for the test and `random_state=0`. It returns a dictionary with `model`, the mean absolute error on the test, and `baseline`, the error of always guessing the average price of the training rows. Then `best_single(df)` returns the name of the one column that predicts the price best when used alone.",
      starter: R`import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split


def compare(df, features):
    pass


def best_single(df):
    pass


if __name__ == "__main__":
    flats = pd.read_csv("flats.csv")
    print(compare(flats, ["size", "age", "km"]))
    print(compare(flats, ["age"]))
    print("Best alone:", best_single(flats))
`,
      solution: R`import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split


def compare(df, features):
    X_train, X_test, y_train, y_test = train_test_split(
        df[features], df["price"], test_size=0.25, random_state=0
    )
    model = LinearRegression().fit(X_train, y_train)
    return {
        "model": mean_absolute_error(y_test, model.predict(X_test)),
        "baseline": mean_absolute_error(y_test, [y_train.mean()] * len(y_test)),
    }


def best_single(df):
    columns = df.columns.drop("price")
    return min(columns, key=lambda column: compare(df, [column])["model"])


if __name__ == "__main__":
    flats = pd.read_csv("flats.csv")
    print(compare(flats, ["size", "age", "km"]))
    print(compare(flats, ["age"]))
    print("Best alone:", best_single(flats))`,
      hint: "`df[features]` with a list gives a table, which is what `fit` wants, also for one column. The baseline uses the average of `y_train` and never of the test rows. For the second function, `min` with a `key` tries every column.",
      checks: [
        ["Measures on the test rows", R`import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
df = pd.read_csv(folder + "/flats.csv"); f = ["size", "age", "km"]
got = run(main=False).call("compare", df, f).value
a, b, c, d = train_test_split(df[f], df["price"], test_size=.25, random_state=0)
want = abs(LinearRegression().fit(a, c).predict(b) - d).mean()
assert abs(got["model"] - want) < 1e-6, f"The error is {got['model']:.2f}. It should be {want:.2f}."
assert abs(got["baseline"] - abs(d - c.mean()).mean()) < 1e-6, f"The baseline is {got['baseline']:.2f}. It should be {abs(d - c.mean()).mean():.2f}."`],
        ["Finds the best column", R`import pandas as pd, numpy as np
r = run(main=False)
assert r.call("best_single", pd.read_csv(folder + "/flats.csv")).value == "size", "For the flats, it should be size."
rng = np.random.default_rng(0); b = rng.random(60)
df = pd.DataFrame({"a": rng.random(60), "price": b * 100 + 5, "b": b})
got = r.call("best_single", df).value
assert got == "b", f"In a table where only b matters, I got {got!r}."`]
      ] }
  ],
  quiz: [
    { q: "What does `model.fit(X, y)` do?", a: ["Predicts y", "Learns from examples", "Measures the error"], c: 1, why: "Afterwards `predict` uses what was learned on new examples." },
    { q: "Your model is off by 30 on average. Is that good?", a: ["Yes", "No", "It depends, for example on what a simple guess achieves"], c: 2, why: "If always guessing the average is off by 28, your model is useless. If that is off by 300, it is great." },
    { q: "Why keep test rows apart?", a: ["To make the training faster", "To see how the model does on examples it has never seen", "scikit-learn demands it"], c: 1, why: "A model can learn its examples by heart. Only new ones show whether it understood." }
  ]
},
{
  id: "classifiers", title: "Sorting into classes", short: "And why accuracy can fool you", badge: "Classifier",
  text: [
    "Spam or not? Which of three flowers? Predicting a class is called classification. The steps are the same: split, fit, predict, measure. `LogisticRegression` is the plain and solid choice, in spite of its name. `RandomForestClassifier` asks many decision trees to vote, and often does well without much care.",
    "Many models want features of a similar size. A pipeline does it in one go: `make_pipeline(StandardScaler(), LogisticRegression())`. It behaves like a single model, and learns the scaling from the training rows only.",
    "Accuracy, the share of right answers, can fool you. If 1 in 100 people is ill, always saying healthy is right in 99% of the cases, and finds nobody. So look at two more. Recall: how many of the ill did we find? Precision: when we say ill, how often is it true? Which one matters more is not a question for the computer."
  ],
  example: R`from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
ill = 1 - y    # in this data, 0 means malignant. Turn it around, so that 1 is what we look for.
X_train, X_test, y_train, y_test = train_test_split(X, ill, random_state=0, stratify=ill)

model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit(X_train, y_train)
guess = model.predict(X_test)

print(confusion_matrix(y_test, guess))
print("accuracy ", round(accuracy_score(y_test, guess), 3))
print("precision", round(precision_score(y_test, guess), 3))
print("recall   ", round(recall_score(y_test, guess), 3))

careful = model.predict_proba(X_test)[:, 1] > 0.1
print("recall when we warn from 10% on:", round(recall_score(y_test, careful), 3))
print("precision then:                 ", round(precision_score(y_test, careful), 3))`,
  note: "In the confusion matrix, rows are the truth and columns the guesses. The number at the bottom left counts ill people whom we missed. A lower limit finds more of them, and worries more healthy people.",
  exercises: [
    { id: "classifiers-1", title: "Count it yourself",
      task: "Write `scores(truth, guess)` for two lists of 0 and 1, without scikit-learn. It returns a dictionary with `accuracy`, `precision` and `recall`. When a score cannot be calculated, because nothing was predicted as 1 or nothing is 1, it is 0.",
      starter: R`def scores(truth, guess):
    pass


if __name__ == "__main__":
    truth = [1, 0, 0, 0, 1, 0, 0, 0, 0, 0]
    print("Always healthy:", scores(truth, [0] * 10))
    print("A real try:    ", scores(truth, [1, 1, 0, 0, 0, 0, 0, 0, 0, 0]))
`,
      solution: R`def scores(truth, guess):
    pairs = list(zip(truth, guess))
    hits = pairs.count((1, 1))
    predicted = sum(guess)
    actual = sum(truth)
    return {
        "accuracy": sum(t == g for t, g in pairs) / len(pairs),
        "precision": hits / predicted if predicted else 0,
        "recall": hits / actual if actual else 0,
    }


if __name__ == "__main__":
    truth = [1, 0, 0, 0, 1, 0, 0, 0, 0, 0]
    print("Always healthy:", scores(truth, [0] * 10))
    print("A real try:    ", scores(truth, [1, 1, 0, 0, 0, 0, 0, 0, 0, 0]))`,
      hint: "Count the hits: truth 1 and guess 1. Precision is hits divided by everything we called 1. Recall is hits divided by everything that is 1.",
      checks: [
        ["Works out all three", R`got = run(main=False).call("scores", [1, 1, 1, 1, 0, 0, 0, 0, 0, 0], [1, 1, 1, 0, 1, 1, 0, 0, 0, 0]).value
want = {"accuracy": .7, "precision": .6, "recall": .75}
assert got and all(abs(got[k] - v) < 1e-9 for k, v in want.items()), f"I got {got}. It should be {want}."`],
        ["Survives the edges", R`r = run(main=False)
got = r.call("scores", [1, 0, 0, 0], [0, 0, 0, 0]).value
assert got == {"accuracy": .75, "precision": 0, "recall": 0}, f"When nothing is predicted as 1, I got {got}."
got = r.call("scores", [0, 0], [1, 0]).value
assert got == {"accuracy": .5, "precision": 0, "recall": 0}, f"When nothing is 1, I got {got}."`]
      ] },
    { id: "classifiers-2", title: "Which wine is it?",
      task: "scikit-learn comes with the chemistry of 178 wines from three growers. Write `build()`, which returns a pipeline of a `StandardScaler` and a `LogisticRegression`, not trained yet. Then `test(model)` loads the data, keeps 30% for the test with `random_state=1` and `stratify=y`, trains the model, and returns the accuracy on the test.",
      starter: R`from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


def build():
    pass


def test(model):
    X, y = load_wine(return_X_y=True)


if __name__ == "__main__":
    print(test(build()))
`,
      solution: R`from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


def build():
    return make_pipeline(StandardScaler(), LogisticRegression())


def test(model):
    X, y = load_wine(return_X_y=True)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.3, random_state=1, stratify=y
    )
    return model.fit(X_train, y_train).score(X_test, y_test)


if __name__ == "__main__":
    print(test(build()))`,
      hint: "A pipeline is used like any other model. `stratify=y` keeps the share of each class equal in both parts. For a classifier, `model.score(X_test, y_test)` is the accuracy.",
      checks: [
        ["Builds a pipeline", R`p = run(main=False).call("build").value
names = [type(s).__name__ for _, s in getattr(p, "steps", [])]
assert names == ["StandardScaler", "LogisticRegression"], f"The steps are {names}."`],
        ["Tests on wines it has not seen", R`r = run(main=False)
class Spy:
    def fit(self, X, y): self.n = len(X); self.m = [list(y).count(k) for k in (0, 1, 2)]; return self
    def predict(self, X): self.t = len(X); return [0] * len(X)
    def score(self, X, y): self.t = len(X); return .5
s = Spy(); r.call("test", s)
assert (s.n, s.t) == (124, 54), f"It trained on {s.n} wines and tested on {s.t}. It should be 124 and 54."
assert s.m == [41, 50, 33], "The classes are not spread evenly. Did you pass stratify=y?"`],
        ["Is right most of the time", R`r = run(main=False)
got = r.call("test", r.call("build").value).value
assert got is not None and got > .94, f"The accuracy is {got}."`]
      ] }
  ],
  quiz: [
    { q: "1 of 1,000 payments is fraud. A model has 99.9% accuracy. Is it good?", a: ["Yes, nearly perfect", "Not necessarily, it may never find any fraud", "No, accuracy must be 100%"], c: 1, why: "Always saying no fraud scores exactly that. Look at the recall." },
    { q: "A smoke alarm should never miss a fire. Which score matters most?", a: ["Recall", "Precision", "Accuracy"], c: 0, why: "A false alarm is annoying, but a missed fire is a disaster." },
    { q: "Why put the scaler into a pipeline?", a: ["It makes the model smaller", "It learns the scaling from training rows only", "To avoid a split"], c: 1, why: "If you scale everything first, the test rows influence the training. The score then looks better than it is." }
  ]
},
{
  id: "honest-models", title: "Models you can trust", short: "Overfitting, validation and leaks", badge: "Truth seeker",
  text: [
    "A student who learns the answers by heart gets full marks on the old exam and fails the new one. Models do the same, and it is called overfitting. You recognise it by a great score in training and a poor one in the test. A model that is too simple is bad at both.",
    "One split can be lucky. Cross-validation cuts the data into, say, five parts, and trains five times, each time with another part as the test. `cross_val_score(model, X, y, cv=5)` gives five scores: look at the average and at the spread. Use it to choose settings, and `GridSearchCV` tries many for you. Keep a last test set that you touch only once, at the very end.",
    "The most dangerous mistake is a leak: something in the features gives the answer away, and will not be known in real life. A model that predicts illness from the name of the ward is not clever. When a score is too good to be true, look for the leak. And ask who is missing in your examples, because a model repeats the unfairness it was shown."
  ],
  example: R`import matplotlib.pyplot as plt
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=3)

depths = range(1, 9)
seen, unseen = [], []
for depth in depths:
    tree = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_train, y_train)
    seen.append(tree.score(X_train, y_train))
    unseen.append(cross_val_score(tree, X_train, y_train, cv=5).mean())

fig, ax = plt.subplots(figsize=(7, 3.5))
ax.plot(depths, seen, marker="o", label="examples it has learned")
ax.plot(depths, unseen, marker="o", label="new examples")
ax.set_xlabel("Depth of the tree")
ax.set_ylabel("Share right")
ax.set_title("Deeper trees remember more, but do not understand more")
ax.legend()
plt.show()`,
  note: "The gap between the two lines is overfitting. From some depth on, the tree only learns the noise.",
  exercises: [
    { id: "honest-models-1", title: "Pick the right depth",
      task: "Write `best_depth(X, y, depths)`. For each depth, it takes the average of a cross-validation with 5 parts of a `DecisionTreeClassifier` with that `max_depth` and `random_state=0`. It returns the depth with the best average. If a smaller depth is less than 0.01 worse than the best one, take the smallest such depth, because simple is easier to trust.",
      starter: R`from sklearn.datasets import load_wine
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier


def best_depth(X, y, depths):
    pass


if __name__ == "__main__":
    X, y = load_wine(return_X_y=True)
    print(best_depth(X, y, [1, 2, 3, 4, 5, 6]))
`,
      solution: R`from sklearn.datasets import load_wine
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier


def best_depth(X, y, depths):
    scores = {}
    for depth in depths:
        tree = DecisionTreeClassifier(max_depth=depth, random_state=0)
        scores[depth] = cross_val_score(tree, X, y, cv=5).mean()
    best = max(scores.values())
    return min(depth for depth, score in scores.items() if score > best - 0.01)


if __name__ == "__main__":
    X, y = load_wine(return_X_y=True)
    print(best_depth(X, y, [1, 2, 3, 4, 5, 6]))`,
      hint: "Collect the averages in a dictionary from depth to score. Then find the best score, and take the smallest depth whose score is above `best - 0.01`.",
      checks: [
        ["Chooses well for the wines", R`from sklearn.datasets import load_wine
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier
X, y = load_wine(return_X_y=True); d = [1, 2, 3, 4, 5]
s = {k: cross_val_score(DecisionTreeClassifier(max_depth=k, random_state=0), X, y, cv=5).mean() for k in d}
want = min(k for k in d if s[k] > max(s.values()) - .01)
got = run(main=False).call("best_depth", X, y, d).value
assert got == want, f"I got {got}. The averages are { {k: round(v, 3) for k, v in s.items()} }, so it should be {want}."`],
        ["Prefers the simple one", R`import numpy as np
X = np.arange(60).reshape(-1, 1) % 10; y = (X[:, 0] > 4).astype(int)
got = run(main=False).call("best_depth", X, y, [5, 3, 1]).value
assert got == 1, f"Here one question is enough, so every depth is equally good and 1 should win. I got {got}."`]
      ] },
    { id: "honest-models-2", title: "Find the leak",
      files: { "loans.csv": LOANS },
      task: "This model predicts whether a loan will be paid back, and it is right in 100% of the cases. That is suspicious. One column was filled in after the loan ended. Another is only a row number. Find both, by looking at the columns and what the tree uses. Then set `FEATURES` to the columns that a bank knows on the day of the request, in the order of the file.",
      starter: R`import pandas as pd
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier

FEATURES = ["id", "income", "amount", "years_at_job", "reminders_sent"]


def score(df):
    tree = DecisionTreeClassifier(max_depth=3, random_state=0)
    return cross_val_score(tree, df[FEATURES], df["paid_back"], cv=5).mean()


loans = pd.read_csv("loans.csv")
print(loans.head())
print("Right in", round(score(loans) * 100), "% of the cases")

tree = DecisionTreeClassifier(max_depth=3, random_state=0).fit(loans[FEATURES], loans["paid_back"])
print(dict(zip(FEATURES, tree.feature_importances_.round(2))))
`,
      solution: R`import pandas as pd
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier

FEATURES = ["income", "amount", "years_at_job"]


def score(df):
    tree = DecisionTreeClassifier(max_depth=3, random_state=0)
    return cross_val_score(tree, df[FEATURES], df["paid_back"], cv=5).mean()


loans = pd.read_csv("loans.csv")
print(loans.head())
print("Right in", round(score(loans) * 100), "% of the cases")

tree = DecisionTreeClassifier(max_depth=3, random_state=0).fit(loans[FEATURES], loans["paid_back"])
print(dict(zip(FEATURES, tree.feature_importances_.round(2))))`,
      hint: "Read the names of the columns as a story in time. Who gets a reminder, and when? The honest score is lower, and worth much more.",
      checks: [
        ["Only what is known on the day", R`got = run().vars["FEATURES"]
assert "reminders_sent" not in got, "Reminders are only sent when somebody does not pay. On the day of the request, nobody knows that number."
assert "id" not in got, "A row number says nothing about a person."
assert list(got) == ["income", "amount", "years_at_job"], f"FEATURES is {got}."`],
        ["The model still learns something", R`import pandas as pd
r = run(); df = pd.read_csv(folder + "/loans.csv")
got = r.call("score", df).value; base = max(df["paid_back"].mean(), 1 - df["paid_back"].mean())
assert base < got < .99, f"The score is {got:.2f}, and always guessing the same gives {base:.2f}."`]
      ] }
  ],
  quiz: [
    { q: "A model is right in 99% of the training examples and 71% of the test examples. What is it doing?", a: ["Overfitting", "Leaking", "Learning well"], c: 0, why: "It knows its examples by heart. Make it simpler, or give it more examples." },
    { q: "What is cross-validation good for?", a: ["It makes models faster", "It gives a steadier score than a single split", "It removes the need for data"], c: 1, why: "Every example is in the test once, so one lucky split cannot fool you." },
    { q: "You tried 200 settings, and picked the one with the best test score. What is wrong?", a: ["Nothing", "That score is now too good, because you chose by it", "200 is too few"], c: 1, why: "Choose with cross-validation, and use the test set once, at the end." }
  ]
},
{
  id: "clusters", title: "Finding groups and likeness", short: "Learning without answers", badge: "Group finder",
  text: [
    "Sometimes nobody knows the right answers, and you want to see what is in the data. Clustering sorts things into groups that are alike. `KMeans(n_clusters=3)` starts with three centres, gives every point to the nearest one, moves each centre to the middle of its points, and repeats that until nothing changes.",
    "It relies on distance, so scale your features first. Otherwise a salary in thousands drowns an age in years. The computer finds groups in any data, even in pure noise. Whether they mean something, and what to call them, is for you to say.",
    "Text can have distances too. `TfidfVectorizer` turns each text into a row of numbers, one for each word. Words that are everywhere, such as `the`, count little, and rare ones count much. `cosine_similarity` then says how alike two rows are, from 0 to 1. Search engines began this way."
  ],
  example: R`import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

points, _ = make_blobs(n_samples=150, centers=3, random_state=4)
model = KMeans(n_clusters=3, n_init=5, random_state=0).fit(points)

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(points[:, 0], points[:, 1], c=model.labels_, cmap="viridis", alpha=0.7)
ax.scatter(*model.cluster_centers_.T, marker="x", s=150, color="red")
ax.set_title("Three groups and their centres")
plt.show()

texts = ["The cat sleeps on the sofa", "A cat on a sofa", "Stock prices fell today"]
table = TfidfVectorizer().fit_transform(texts)
print(cosine_similarity(table).round(2))`,
  note: "Set `n_clusters` to 5. The model obeys and cuts real groups in two. In the table of likeness, each text is compared with each other, so the diagonal is always 1.",
  exercises: [
    { id: "clusters-1", title: "Kinds of customers",
      files: { "customers.csv": "name,visits,spent\nAda,40,300\nSam,38,250\nNoor,42,330\nKim,3,2900\nBo,2,3100\nLee,4,2700\nMax,3,90\nIda,1,60\nTom,2,110\n" },
      task: "Write `groups(df, k)`. It scales `visits` and `spent`, runs `KMeans` with `k` clusters, `n_init=10` and `random_state=0`, and returns a list of sorted lists of names, one for each group. The group with the highest average in `spent` comes first.",
      starter: R`import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler


def groups(df, k):
    pass


if __name__ == "__main__":
    customers = pd.read_csv("customers.csv")
    for names in groups(customers, 3):
        print(names)
`,
      solution: R`import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler


def groups(df, k):
    scaled = StandardScaler().fit_transform(df[["visits", "spent"]])
    labels = KMeans(n_clusters=k, n_init=10, random_state=0).fit_predict(scaled)
    order = df.groupby(labels)["spent"].mean().sort_values(ascending=False).index
    return [sorted(df.loc[labels == label, "name"]) for label in order]


if __name__ == "__main__":
    customers = pd.read_csv("customers.csv")
    for names in groups(customers, 3):
        print(names)`,
      hint: "`fit_predict` returns one label for each row. You can group a table by any array of the same length: `df.groupby(labels)[\"spent\"].mean()`. Then sort that, and take the labels from its index.",
      checks: [
        ["Finds the three kinds", R`import pandas as pd
got = run(main=False).call("groups", pd.read_csv(folder + "/customers.csv"), 3).value
assert got == [["Bo", "Kim", "Lee"], ["Ada", "Noor", "Sam"], ["Ida", "Max", "Tom"]], f"I got {got}."`],
        ["Scales first", R`import pandas as pd
df = pd.DataFrame({"name": list("abcdef"), "visits": [1, 2, 1, 50, 51, 52], "spent": [1000, 1300, 1600, 1100, 1400, 1650]})
got = run(main=False).call("groups", df, 2).value
assert got == [["d", "e", "f"], ["a", "b", "c"]], f"Here the visits make the difference, but I got {got}. Did you scale both columns?"`]
      ] },
    { id: "clusters-2", title: "A small search engine",
      task: "Write `search(texts, question, n)`. It returns the `n` texts most like the question, best first, and leaves out any that have nothing in common with it. Use a `TfidfVectorizer` with `stop_words=\"english\"`.",
      starter: R`from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

HELP = [
    "How do I reset my password?",
    "My parcel has not arrived",
    "Can I change the address of my parcel?",
    "The app shows a white screen",
]


def search(texts, question, n=2):
    pass


if __name__ == "__main__":
    print(search(HELP, "where is my parcel"))
    print(search(HELP, "I forgot the password"))
    print(search(HELP, "banana"))
`,
      solution: R`from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

HELP = [
    "How do I reset my password?",
    "My parcel has not arrived",
    "Can I change the address of my parcel?",
    "The app shows a white screen",
]


def search(texts, question, n=2):
    vectorizer = TfidfVectorizer(stop_words="english")
    table = vectorizer.fit_transform(texts)
    likeness = cosine_similarity(vectorizer.transform([question]), table)[0]
    ranked = sorted(zip(likeness, texts), key=lambda pair: pair[0], reverse=True)
    return [text for score, text in ranked if score > 0][:n]


if __name__ == "__main__":
    print(search(HELP, "where is my parcel"))
    print(search(HELP, "I forgot the password"))
    print(search(HELP, "banana"))`,
      hint: "Learn the words from the texts with `fit_transform(texts)`. For the question use only `transform([question])`, so that it is described with the same words. `cosine_similarity(a, b)[0]` is one number for each text.",
      checks: [
        ["Finds the best match first", R`r = run(main=False)
t = ["green apples and pears", "red apples apples apples", "blue cars"]
got = r.call("search", t, "apples", 2).value
assert got == [t[1], t[0]], f"For apples I got {got}."
got = r.call("search", r.vars["HELP"], "I forgot the password", 2).value
assert got == ["How do I reset my password?"], f"I got {got}."`],
        ["Leaves out what does not fit", R`r = run(main=False)
assert r.call("search", ["blue cars", "the end"], "banana", 5).value == [], "Nothing here is about bananas, so the list should be empty."
got = r.call("search", ["the blue car", "the end is near"], "the car", 5).value
assert got == ["the blue car"], f"The word the should not count. I got {got}."
got = r.call("search", ["tea one", "tea two", "tea three"], "tea", 2).value
assert len(got) == 2, f"With n=2 I got {len(got)} texts."`]
      ] }
  ],
  quiz: [
    { q: "What is missing in clustering, compared with classification?", a: ["Features", "The right answers", "Distances"], c: 1, why: "Nobody tells the model which group is which. It only sees what is alike." },
    { q: "KMeans found four groups in your data. Does that prove there are four kinds of customers?", a: ["Yes", "No, it always finds as many as you ask for", "Only with more data"], c: 1, why: "Try other numbers, look at the groups, and ask whether they make sense." },
    { q: "Why does TF-IDF give the word `the` a low weight?", a: ["It is short", "It is in nearly every text, so it says little", "It is not a noun"], c: 1, why: "A word helps when it sets a text apart from the others." }
  ]
},
{
  id: "neural", title: "Inside a neural network", short: "Build one, then meet PyTorch", badge: "Brain builder",
  text: [
    "The AI you talk to is a neural network, and its smallest part is simple. A neuron multiplies each input by a weight, adds everything and a bias, and sends the result through a curve, so that it does not just draw straight lines. A layer is many neurons side by side, which is one matrix multiplication: `x @ weights + bias`. A deep network is many layers in a row.",
    "Learning means turning thousands of small knobs. The network guesses, and a loss measures how wrong it was. The gradient says for each weight in which direction the loss grows. Go one small step the other way, and repeat. The size of that step is the learning rate. Too small takes forever, and too large jumps over the goal.",
    "TensorFlow and PyTorch work out the gradients for you and use graphics cards. They are far too large to run in this page. But below you train a real network with NumPy, and after that, their code will look familiar."
  ],
  samples: [
    { title: "The same network in PyTorch", python: true, text: "For your own computer, after `pip install torch`. `backward()` finds all the gradients, and the optimizer takes the step.", code: R`import torch
from torch import nn

X = torch.tensor([[0.0, 0], [0, 1], [1, 0], [1, 1]])
y = torch.tensor([[0.0], [1], [1], [0]])

model = nn.Sequential(nn.Linear(2, 8), nn.Tanh(), nn.Linear(8, 1))
loss_function = nn.BCEWithLogitsLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.05)

for step in range(500):
    loss = loss_function(model(X), y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

print(torch.sigmoid(model(X)).round())` },
    { title: "And in TensorFlow, with Keras", python: true, text: "Keras hides the loop as well. `fit` does the guessing, measuring and stepping.", code: R`import numpy as np
from tensorflow import keras

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([0, 1, 1, 0])

model = keras.Sequential([
    keras.Input(shape=(2,)),
    keras.layers.Dense(8, activation="tanh"),
    keras.layers.Dense(1, activation="sigmoid"),
])
model.compile(optimizer=keras.optimizers.Adam(0.05), loss="binary_crossentropy")
model.fit(X, y, epochs=500, verbose=0)
print(model.predict(X).round())` }
  ],
  example: R`import matplotlib.pyplot as plt
import numpy as np

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([[0], [1], [1], [0]])    # true when exactly one of them is 1

rng = np.random.default_rng(1)
W1, b1 = rng.normal(size=(2, 8)), np.zeros(8)
W2, b2 = rng.normal(size=(8, 1)), np.zeros(1)
losses = []

for step in range(1000):
    # guess
    hidden = np.tanh(X @ W1 + b1)
    guess = 1 / (1 + np.exp(-(hidden @ W2 + b2)))
    losses.append(-np.mean(y * np.log(guess) + (1 - y) * np.log(1 - guess)))
    # who is to blame? from the back to the front
    error = (guess - y) / len(X)
    blame = (error @ W2.T) * (1 - hidden**2)
    # one small step
    W2 -= 0.5 * hidden.T @ error
    b2 -= 0.5 * error.sum(axis=0)
    W1 -= 0.5 * X.T @ blame
    b1 -= 0.5 * blame.sum(axis=0)

print(guess.round(2))
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(losses)
ax.set_title("The loss shrinks as it learns")
ax.set_xlabel("Step")
plt.show()`,
  note: "No straight line can solve this puzzle, but eight hidden neurons can. Change 0.5 to 0.01 in all four lines, and it hardly learns in the same time.",
  exercises: [
    { id: "neural-1", title: "Train one neuron",
      task: "One neuron with a sigmoid is the same as logistic regression. Finish `train(X, y, steps, rate)`. Start with `w` as zeros, one for each column, and `b` as 0. In every step, `guess = sigmoid(X @ w + b)` and `error = guess - y`. The gradient for `w` is `X.T @ error / n`, and for `b` it is the average error. Go `rate` times the gradient the other way. Return `w` and `b`. Then `predict(X, w, b)` returns 1 where the guess is at least 0.5, and otherwise 0.",
      starter: R`import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def train(X, y, steps=1000, rate=0.1):
    pass


def predict(X, w, b):
    pass


if __name__ == "__main__":
    # hours of study and of sleep, and whether the exam was passed
    X = np.array([[1, 5], [2, 8], [3, 4], [6, 7], [7, 5], [8, 8]], dtype=float)
    y = np.array([0, 0, 0, 1, 1, 1])
    w, b = train(X, y)
    print("weights", w.round(2), "bias", round(b, 2))
    print(predict(X, w, b))
`,
      solution: R`import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def train(X, y, steps=1000, rate=0.1):
    w, b = np.zeros(X.shape[1]), 0.0
    for _ in range(steps):
        error = sigmoid(X @ w + b) - y
        w -= rate * X.T @ error / len(X)
        b -= rate * error.mean()
    return w, b


def predict(X, w, b):
    return (sigmoid(X @ w + b) >= 0.5).astype(int)


if __name__ == "__main__":
    # hours of study and of sleep, and whether the exam was passed
    X = np.array([[1, 5], [2, 8], [3, 4], [6, 7], [7, 5], [8, 8]], dtype=float)
    y = np.array([0, 0, 0, 1, 1, 1])
    w, b = train(X, y)
    print("weights", w.round(2), "bias", round(b, 2))
    print(predict(X, w, b))`,
      hint: "The loop has three lines: the error, the step for `w`, and the step for `b`. Work out the error once, before you change `w`. When something fails, print the shapes: `X` is (n, 2), `w` is (2,), and `error` is (n,).",
      checks: [
        ["The first step is right", R`import numpy as np
X, y = np.array([[1., 2.], [3., 4.]]), np.array([0, 1])
w, b = run(main=False).call("train", X, y, 1, 1.0).value
assert np.allclose(w, [.5, .5]) and abs(b) < 1e-9, f"After one step with rate 1, w is {w} and b is {b}. They should be [0.5 0.5] and 0."
w, b = run(main=False).call("train", X, np.array([1, 1]), 1, .2).value
assert np.allclose(w, [.2, .3]) and abs(b - .1) < 1e-9, f"With other answers and rate 0.2, w is {w} and b is {b}. They should be [0.2 0.3] and 0.1."`],
        ["It learns", R`import numpy as np
rng = np.random.default_rng(0); X = rng.normal(size=(80, 2)); y = (X[:, 0] - 2 * X[:, 1] > .3).astype(int)
r = run(main=False); w, b = r.call("train", X, y, 2000, .5).value
got = (r.call("predict", X, w, b).value == y).mean()
assert got > .96, f"It gets {got:.0%} of the training examples right. It should be nearly all."
assert w[0] > 0 > w[1], f"The first input speaks for 1 and the second against it, but the weights are {w}."`],
        ["Predicts 0 and 1", R`import numpy as np
got = run(main=False).call("predict", np.array([[0.], [1.], [-1.]]), np.array([2.]), 0.0).value
assert list(got) == [1, 1, 0], f"With w = 2 and b = 0, the inputs 0, 1 and -1 gave {got}. A guess of exactly 0.5 counts as 1."`]
      ] }
  ],
  quiz: [
    { q: "What is a layer, seen by NumPy?", a: ["A loop over neurons", "A matrix multiplication, an addition and a curve", "A dictionary of weights"], c: 1, why: "That is why graphics cards, which are good at matrices, made modern AI possible." },
    { q: "The loss jumps up and down and never settles. What do you try first?", a: ["A smaller learning rate", "More layers", "Fewer examples"], c: 0, why: "Steps that are too large jump over the lowest point again and again." },
    { q: "Why does a network need a curve between its layers?", a: ["To save memory", "Without it, many layers can do no more than one", "To make it random"], c: 1, why: "A row of straight-line steps is again one straight line." }
  ]
},
{
  id: "price-model", project: true, title: "Price predictor, start to finish", short: "Project: a model somebody could use", badge: "Forecaster",
  text: [
    "A model in a script helps nobody. Here you build the whole path for a shop that buys used laptops: read the list of past sales, prepare columns with words as well as numbers, choose between two models, test once, save the model, and use it from another function.",
    "Models want numbers, so words become columns of 0 and 1: `brand_Nord`, `brand_Sol`. `OneHotEncoder` does that, and `ColumnTransformer` says which column gets which treatment. Put it in a pipeline with the model, and nobody can forget a step later."
  ],
  steps: [
    "`build(kind)` returns a pipeline. It has a `ColumnTransformer` that turns `brand` into columns with `OneHotEncoder(handle_unknown=\"ignore\")` and lets the rest through. Then comes `LinearRegression` for `line`, or `RandomForestRegressor(n_estimators=60, random_state=0)` for `forest`. Another kind raises a `ValueError`.",
    "`choose(X, y)` compares both kinds with `cross_val_score`, `cv=4` and `scoring=\"neg_mean_absolute_error\"`, and returns the name of the better one.",
    "`create(filename, model_file)` reads the CSV and keeps a quarter for the test, with `random_state=0`. It chooses and trains with the rest, saves the model with `joblib.dump`, and returns the mean absolute error on the test.",
    "`price(model_file, brand, age, memory, screen)` loads the model and returns a whole number, never below 0."
  ],
  exercises: [
    { id: "price-model-1", title: "From file to forecast", points: 60,
      files: { "laptops.csv": LAPTOPS },
      task: "Finish the four functions. The target is the column `price`, and all others are features. The table that you predict from needs the same column names as the one you trained with.",
      starter: R`import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder


def build(kind):
    pass


def choose(X, y):
    pass


def create(filename, model_file):
    pass


def price(model_file, brand, age, memory, screen):
    pass


if __name__ == "__main__":
    error = create("laptops.csv", "model.joblib")
    print("Off by", error, "on average")
    print("Our offer:", price("model.joblib", "Nord", 2, 16, 14))
`,
      solution: R`import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder


def build(kind):
    if kind == "line":
        model = LinearRegression()
    elif kind == "forest":
        model = RandomForestRegressor(n_estimators=60, random_state=0)
    else:
        raise ValueError(f"unknown kind of model: {kind}")
    words = OneHotEncoder(handle_unknown="ignore")
    return make_pipeline(
        ColumnTransformer([("brand", words, ["brand"])], remainder="passthrough"), model
    )


def choose(X, y):
    def score(kind):
        return cross_val_score(build(kind), X, y, cv=4, scoring="neg_mean_absolute_error").mean()

    return max(["line", "forest"], key=score)


def create(filename, model_file):
    df = pd.read_csv(filename)
    X_train, X_test, y_train, y_test = train_test_split(
        df.drop(columns="price"), df["price"], test_size=0.25, random_state=0
    )
    model = build(choose(X_train, y_train)).fit(X_train, y_train)
    joblib.dump(model, model_file)
    return mean_absolute_error(y_test, model.predict(X_test))


def price(model_file, brand, age, memory, screen):
    row = pd.DataFrame([{"brand": brand, "age": age, "memory": memory, "screen": screen}])
    return max(0, round(float(joblib.load(model_file).predict(row)[0])))


if __name__ == "__main__":
    error = create("laptops.csv", "model.joblib")
    print("Off by", error, "on average")
    print("Our offer:", price("model.joblib", "Nord", 2, 16, 14))`,
      hint: "`ColumnTransformer([(\"brand\", OneHotEncoder(handle_unknown=\"ignore\"), [\"brand\"])], remainder=\"passthrough\")` is the first step. The scores are negative errors, so the highest is the best: use `max`. For one prediction, make a table with one row: `pd.DataFrame([{\"brand\": brand, ...}])`.",
      checks: [
        ["Builds both kinds", R`r = run(main=False)
got = [type(r.call("build", k).value.steps[-1][1]).__name__ for k in ("line", "forest")]
assert got == ["LinearRegression", "RandomForestRegressor"], f"The models are {got}."
first = r.call("build", "line").value.steps[0][1]
assert type(first).__name__ == "ColumnTransformer", f"The first step is a {type(first).__name__}."
try: r.vars["build"]("magic")
except ValueError: pass
else: raise AssertionError("An unknown kind should raise a ValueError.")`],
        ["Chooses the better one", R`import pandas as pd, numpy as np
r = run(main=False); rng = np.random.default_rng(0); n = 80
X = pd.DataFrame({"brand": rng.choice(["a", "b"], n), "age": rng.random(n) * 10})
got = r.call("choose", X, X["age"] * -30 + 500).value
assert got == "line", f"When the price falls in a straight line, I got {got!r}."
got = r.call("choose", X, np.where((X["age"] > 3) & (X["age"] < 6), 900, 100)).value
assert got == "forest", f"When only the middle ages are worth much, I got {got!r}."`],
        ["Trains, tests and saves", R`import os
r = run(main=False); got = r.call("create", "laptops.csv", "m.joblib").value
assert got is not None and 5 < got < 60, f"The error on the test is {got}. It should be somewhere below 60."
assert "m.joblib" in os.listdir(folder), "There is no file m.joblib."`],
        ["Makes an offer", R`r = run(main=False); r.call("create", "laptops.csv", "m.joblib")
new, old = r.call("price", "m.joblib", "Nord", 1, 32, 14).value, r.call("price", "m.joblib", "Nord", 6, 8, 14).value
assert isinstance(new, int) and new > old + 200, f"A new one with much memory gets {new!r}, and an old one with little gets {old!r}."
assert isinstance(r.call("price", "m.joblib", "Unheard", 2, 16, 14).value, int), "An unknown brand should still get a price."
got = r.call("price", "m.joblib", "Sol", 60, 4, 13).value
assert got >= 0, f"A laptop of 60 years old gets {got}."`]
      ] }
  ],
  extra: "Keep going: put `price` behind a Flask page with a small form. And think about next year. Prices change, so how would you notice that the model has become old?"
},
{
  id: "asyncio", title: "Waiting for many things at once", short: "async and await", badge: "Juggler",
  text: [
    "Much of what a program does is waiting: for a website, a database, a disk. If you fetch twenty pages one after another, you wait twenty times. With `asyncio`, one program starts them all and carries on with whichever answers first. Like a cook, who does not stare at the pot until it boils.",
    "`async def` makes a coroutine: a function that can pause. `await` is where it pauses, and where others get their turn. Calling a coroutine does nothing yet. It has to be awaited, or started with `asyncio.run(main())` at the top. `await asyncio.gather(a(), b())` runs several at once and returns the results in order. A `TaskGroup` does so too, and stops all others when one fails.",
    "Two warnings. Never use `time.sleep` or a long calculation in a coroutine, for nobody else gets a turn. And be kind to others: an `asyncio.Semaphore(5)` lets only five through at once. In this app the waiting is played on a fast clock, so you see the right times without sitting through them."
  ],
  samples: [
    { title: "With real websites", python: true, text: "`httpx` is a popular library for this. Try it on your own computer after `pip install httpx`.", code: R`import asyncio
import httpx


async def size(client, address):
    answer = await client.get(address)
    return address, len(answer.text)


async def main():
    pages = ["https://www.python.org", "https://docs.python.org"]
    async with httpx.AsyncClient(timeout=10) as client:
        for address, count in await asyncio.gather(*(size(client, p) for p in pages)):
            print(address, count)


asyncio.run(main())` }
  ],
  example: R`import asyncio
import time


async def fetch(name, seconds):
    print(f"  start {name}")
    await asyncio.sleep(seconds)    # here, a real program waits for the network
    print(f"  {name} is there")
    return name.upper()


async def main():
    start = time.perf_counter()
    await fetch("news", 2)
    await fetch("weather", 1)
    print(f"One by one: {time.perf_counter() - start:.1f} seconds")

    start = time.perf_counter()
    results = await asyncio.gather(fetch("news", 2), fetch("weather", 1))
    print(f"Together: {time.perf_counter() - start:.1f} seconds, {results}")


asyncio.run(main())`,
  note: "Together takes as long as the slowest one. The results come in the order in which you asked, even though the weather was there first.",
  exercises: [
    { id: "asyncio-1", title: "All prices at once",
      task: "`ask(shop)` takes a while and gives the price in one shop, or raises a `ConnectionError`. Write the coroutine `cheapest(shops, ask)`. It asks all shops at the same time, and returns the name of the shop with the lowest price. Give each shop 3 seconds. Whoever is too slow or cannot be reached is skipped. When nobody answers, it returns `None`.",
      starter: R`import asyncio

SHOPS = {"Corner": (1, 12.5), "Mega": (2, 9.9), "Slowpoke": (60, 1.0)}


async def ask(shop):
    seconds, price = SHOPS[shop]
    await asyncio.sleep(seconds)
    return price


async def cheapest(shops, ask):
    pass


if __name__ == "__main__":
    print(asyncio.run(cheapest(SHOPS, ask)))
`,
      solution: R`import asyncio

SHOPS = {"Corner": (1, 12.5), "Mega": (2, 9.9), "Slowpoke": (60, 1.0)}


async def ask(shop):
    seconds, price = SHOPS[shop]
    await asyncio.sleep(seconds)
    return price


async def cheapest(shops, ask):
    async def offer(shop):
        try:
            return await asyncio.wait_for(ask(shop), 3), shop
        except (TimeoutError, ConnectionError):
            return None

    offers = await asyncio.gather(*(offer(shop) for shop in shops))
    return min((o for o in offers if o), default=(None, None))[1]


if __name__ == "__main__":
    print(asyncio.run(cheapest(SHOPS, ask)))`,
      hint: "Write a small coroutine inside that handles one shop: `await asyncio.wait_for(ask(shop), 3)` in a `try`, and `None` when it fails. Then `gather` them all. A star unpacks the generator: `gather(*(offer(s) for s in shops))`.",
      checks: [
        ["Finds the lowest price", R`import asyncio
async def ask(shop): await asyncio.sleep(1); return {"a": 5, "b": 3, "c": 4}[shop]
f = run(main=False).vars["cheapest"]
got = asyncio.run(f(["a", "b", "c"], ask))
assert got == "b", f"I got {got!r}."`],
        ["Asks at the same time", R`import asyncio, time
async def ask(shop): await asyncio.sleep(2); return shop
f = run(main=False).vars["cheapest"]; t = time.perf_counter()
asyncio.run(f([1, 2, 3, 4, 5], ask)); t = time.perf_counter() - t
assert t < 3, f"Five shops of 2 seconds each took {t:.0f} seconds."`],
        ["Skips slow and broken shops", R`import asyncio, time
async def ask(shop):
    if shop == "down": raise ConnectionError("no answer")
    await asyncio.sleep(100 if shop == "slow" else 1); return 1 if shop == "slow" else 9
f = run(main=False).vars["cheapest"]; t = time.perf_counter()
got = asyncio.run(f(["slow", "down", "ok"], ask)); t = time.perf_counter() - t
assert got == "ok", f"I got {got!r}."
assert t < 4, f"It waited {t:.0f} seconds. After 3 it should give up."
assert asyncio.run(f(["down", "slow"], ask)) is None, "When nobody answers, it should be None."`]
      ] }
  ],
  quiz: [
    { q: "What happens on a line with only `fetch(\"news\")`, when `fetch` is an `async def`?", a: ["It runs in the background", "Nothing, the coroutine was never awaited", "It blocks the program"], c: 1, why: "Python warns you as well: coroutine was never awaited." },
    { q: "Three requests take 1, 2 and 4 seconds. How long does `gather` need?", a: ["About 4 seconds", "7 seconds", "1 second"], c: 0, why: "They wait together, so only the slowest one counts." },
    { q: "Does asyncio make a heavy calculation faster?", a: ["Yes, it uses all processors", "No, it only helps while waiting", "Only with `gather`"], c: 1, why: "There is one worker, who never waits idly. Calculating keeps that worker busy." }
  ]
},
{
  id: "parallel", title: "Threads and processes", short: "And when to use which", badge: "Foreman",
  text: [
    "Asyncio needs libraries that know how to `await`. For ordinary functions that wait, use threads. `ThreadPoolExecutor` hires a few workers and hands out the jobs: `pool.map(fetch, addresses)` returns the results in order. `pool.submit(...)` gives a future, which you can ask for its `result()`. An error in a job comes back at that moment.",
    "Threads share all variables, and that is where the trouble starts. `count = count + 1` is reading, adding and writing. When two threads do that at the same time, one of the additions can get lost. Such a bug appears once in a thousand runs. Protect it with a `Lock`: `with lock:` lets one in at a time. Better still, share nothing, and let each job return its result.",
    "Normal Python runs only one thread's code at a time, so threads do not speed up calculating. For that there is `ProcessPoolExecutor`, with real extra processes on other cores. It works the same way, but sending the data back and forth takes time too. In this page there is one core and no real threads. A stand-in shows the times that you would see, while the jobs really run one after another."
  ],
  samples: [
    { title: "All cores at work", python: true, text: "Run this on your own computer. The last lines under `if __name__` are required, because every new process reads the file again.", code: R`import time
from concurrent.futures import ProcessPoolExecutor


def count_primes(limit):
    return sum(all(n % d for d in range(2, int(n**0.5) + 1)) for n in range(2, limit))


if __name__ == "__main__":
    limits = [300_000] * 4
    start = time.perf_counter()
    list(map(count_primes, limits))
    print(f"One by one: {time.perf_counter() - start:.1f} seconds")

    start = time.perf_counter()
    with ProcessPoolExecutor() as pool:
        list(pool.map(count_primes, limits))
    print(f"On all cores: {time.perf_counter() - start:.1f} seconds")` }
  ],
  example: R`import time
from concurrent.futures import ThreadPoolExecutor


def download(name):
    time.sleep(2)    # an ordinary function that waits
    return f"{name}: ready"


names = ["a", "b", "c", "d", "e", "f"]

start = time.perf_counter()
for name in names:
    download(name)
print(f"One by one: {time.perf_counter() - start:.0f} seconds")

for workers in (2, 3, 6):
    start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=workers) as pool:
        results = list(pool.map(download, names))
    print(f"{workers} workers: {time.perf_counter() - start:.0f} seconds")

print(results)`,
  note: "Six jobs of 2 seconds with 2 workers take 6 seconds. What do you expect with 4 workers? Try it.",
  exercises: [
    { id: "parallel-1", title: "Download with a team",
      task: "Write `download_all(names, download, workers=4)`. It runs `download(name)` for every name with a pool of threads. It returns two things: a dictionary from name to result, and a dictionary from name to the text of the error for those that failed. One failure must not stop the rest.",
      starter: R`import time
from concurrent.futures import ThreadPoolExecutor


def download(name):
    time.sleep(1)
    if name == "secret.txt":
        raise PermissionError("not for you")
    return len(name)


def download_all(names, download, workers=4):
    pass


if __name__ == "__main__":
    print(download_all(["a.txt", "secret.txt", "photo.png"], download))
`,
      solution: R`import time
from concurrent.futures import ThreadPoolExecutor


def download(name):
    time.sleep(1)
    if name == "secret.txt":
        raise PermissionError("not for you")
    return len(name)


def download_all(names, download, workers=4):
    good, bad = {}, {}
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {name: pool.submit(download, name) for name in names}
        for name, future in futures.items():
            try:
                good[name] = future.result()
            except Exception as error:
                bad[name] = str(error)
    return good, bad


if __name__ == "__main__":
    print(download_all(["a.txt", "secret.txt", "photo.png"], download))`,
      hint: "First submit all jobs, and keep a dictionary from name to future. Only then ask for the results, each in its own `try`. If you call `result()` directly after `submit`, the jobs run one after another again.",
      checks: [
        ["Keeps results and errors apart", R`def d(n):
    if n < 0: raise ValueError(f"bad {n}")
    return n * 2
got = run(main=False).call("download_all", [1, -1, 3, -2], d).value
assert got is not None and tuple(got) == ({1: 2, 3: 6}, {-1: "bad -1", -2: "bad -2"}), f"I got {got}."`],
        ["Works at the same time", R`import time
def d(n): time.sleep(1); return n
r = run(main=False)
t = r.call("download_all", list(range(8)), d).took
assert 1.9 < t < 2.5, f"8 jobs of 1 second with 4 workers took {t:.0f} seconds. It should be 2."
t = r.call("download_all", list(range(8)), d, 8).took
assert t < 1.5, f"With 8 workers it took {t:.0f} seconds. It should be 1."`]
      ] }
  ],
  quiz: [
    { q: "You need to resize 5,000 photos, which is heavy calculating. What helps?", a: ["`ProcessPoolExecutor`", "`asyncio`", "More threads, always"], c: 0, why: "Processes use several cores at once. Threads and asyncio help while waiting." },
    { q: "Two threads both do `total += 1` many times, and the total is too low. Why?", a: ["Python counts badly", "Both read the same old value, and one addition gets lost", "Threads have their own copy"], c: 1, why: "It is a race condition. Use a `Lock`, or let each thread return its own count." },
    { q: "When does a future raise the error of its job?", a: ["At `submit`", "When you ask for `result()`", "Never"], c: 1, why: "If you never ask, you never find out. So always collect the results." }
  ]
},
{
  id: "profiling", title: "Finding what is slow", short: "Measure first, then speed up", badge: "Speed tuner",
  text: [
    "Programmers are bad at guessing where the time goes. So measure. `cProfile` counts how often each function was called and how long it took. In its table, `tottime` is the time in the function itself, and `cumtime` includes everything that it called. Usually a few lines take nearly all of the time, and only those matter.",
    "To compare two small pieces, use `timeit`. It repeats them many times, so that chance does not decide. For memory there is `tracemalloc`. A generator that yields one row at a time needs far less memory than a list with all of them.",
    "The largest gains come from another approach. Looking something up in a list means walking past everything, while a set or a dictionary knows where to look. A loop in a loop over 10,000 items is a hundred million steps. Work done twice can be remembered with `functools.cache`. And stop when it is fast enough: clear code is worth more than a millisecond."
  ],
  example: R`import cProfile
import pstats
import timeit


def is_known(name, names):
    return name in names


def count_known(visitors, names):
    return sum(is_known(v, names) for v in visitors)


names = [f"user{n}" for n in range(2000)]
visitors = [f"user{n * 3}" for n in range(1500)]

profile = cProfile.Profile()
profile.enable()
count_known(visitors, names)
profile.disable()
pstats.Stats(profile).strip_dirs().sort_stats("tottime").print_stats(4)

fast = set(names)
slow_time = timeit.timeit(lambda: count_known(visitors, names), number=3)
fast_time = timeit.timeit(lambda: count_known(visitors, fast), number=3)
print(f"list {slow_time:.3f}s, set {fast_time:.4f}s: {slow_time / fast_time:.0f} times faster")`,
  note: "The only change is `set(names)`. Make both numbers ten times smaller, and see how the gain shrinks. For small data it hardly matters.",
  exercises: [
    { id: "profiling-1", title: "Same answer, sooner",
      task: "These three functions are right but slow. Rewrite them, so that they give the same results without a loop in a loop. `common(a, b)`: what is in both, each once, in the order of `a`. `pair(numbers, target)`: does any pair at two different places add up to the target? `running(numbers)`: the average of all numbers up to each place. The checks count the work, so a faster computer will not help you.",
      starter: R`def common(a, b):
    result = []
    for x in a:
        if x in b and x not in result:
            result.append(x)
    return result


def pair(numbers, target):
    for i in range(len(numbers)):
        for j in range(i + 1, len(numbers)):
            if numbers[i] + numbers[j] == target:
                return True
    return False


def running(numbers):
    return [sum(numbers[: i + 1]) / (i + 1) for i in range(len(numbers))]


if __name__ == "__main__":
    print(common([3, 1, 3, 2], [2, 3, 5]))
    print(pair([4, 9, 1], 10), pair([5, 2], 10))
    print(running([2, 4, 9]))
`,
      solution: R`def common(a, b):
    both = set(b)
    return [x for x in dict.fromkeys(a) if x in both]


def pair(numbers, target):
    seen = set()
    for number in numbers:
        if target - number in seen:
            return True
        seen.add(number)
    return False


def running(numbers):
    result, total = [], 0
    for count, number in enumerate(numbers, 1):
        total += number
        result.append(total / count)
    return result


if __name__ == "__main__":
    print(common([3, 1, 3, 2], [2, 3, 5]))
    print(pair([4, 9, 1], 10), pair([5, 2], 10))
    print(running([2, 4, 9]))`,
      hint: "For `common`, make a set of `b`. `dict.fromkeys(a)` removes doubles and keeps the order. For `pair`, remember the numbers you have seen and ask whether `target - number` is among them. For `running`, keep one total and add to it.",
      checks: [
        ["Still gives the same results", R`r = run(main=False)
assert r.call("common", [3, 1, 3, 2], [2, 3, 5]).value == [3, 2], "common([3, 1, 3, 2], [2, 3, 5]) should be [3, 2]."
got = [r.call("pair", n, 10).value for n in ([4, 9, 1], [5, 2], [5, 5], [], [10, 0])]
assert got == [True, False, True, False, True], f"pair gave {got} for five small lists. Mind that one 5 is no pair, but two are."
assert r.call("running", [2, 4, 9]).value == [2, 3, 5] and r.call("running", []).value == [], "running([2, 4, 9]) should be [2, 3, 5]."`],
        ["Does far less work", R`class N(int):
    steps = 0
    def __eq__(s, o): N.steps += 1; return int(s) == int(o)
    def __hash__(s): return hash(int(s))
    def __add__(s, o): N.steps += 1; return N(int(s) + int(o))
    __radd__ = __add__
    def __sub__(s, o): return N(int(s) - int(o))
    def __rsub__(s, o): return N(int(o) - int(s))
r = run(main=False); n = [N(i) for i in range(400)]
for name, args in (("common", (n, [N(i + 400) for i in range(400)])), ("pair", (n, 5000)), ("running", (n,))):
    N.steps = 0; r.call(name, *args)
    assert N.steps < 4000, f"{name} compares or adds {N.steps:,} times for 400 numbers. A few hundred is enough."`]
      ] },
    { id: "profiling-2", title: "A file that does not fit in memory",
      task: "This function reads the whole log into memory. For a file of 20 GB that is the end. Write `slowest(lines)`, which takes any source of lines, also one that you can only go through once, and returns the path and the time of the slowest request, without keeping the lines. A line looks like `GET /home 35`. Lines that do not have that shape are skipped. Without a good line, return `None`.",
      starter: R`def slowest(lines):
    lines = list(lines)
    # you can do without this list
    pass


if __name__ == "__main__":
    print(slowest(["GET /home 35", "oops", "POST /pay 410", "GET /home 20"]))
`,
      solution: R`def requests(lines):
    for line in lines:
        parts = line.split()
        if len(parts) == 3 and parts[2].isdigit():
            yield parts[1], int(parts[2])


def slowest(lines):
    return max(requests(lines), key=lambda request: request[1], default=None)


if __name__ == "__main__":
    print(slowest(["GET /home 35", "oops", "POST /pay 410", "GET /home 20"]))`,
      hint: "Write a generator that yields `(path, time)` for each good line. `max` takes a generator, looks at one item at a time, and has `default=None` for when there is nothing.",
      checks: [
        ["Finds the slowest request", R`r = run(main=False)
got = r.call("slowest", ["GET /home 35", "oops", "POST /pay 410", "GET /x abc", "GET /home 20"]).value
assert got is not None and tuple(got) == ("/pay", 410), f"I got {got!r}."
assert r.call("slowest", ["oops", ""]).value is None, "Without a good line, it should be None."`],
        ["Keeps no lines in memory", R`import weakref
class Line(str): pass
def feed(refs, top):
    for i in range(300):
        line = Line(f"GET /p{i} {i % 97}"); refs.append(weakref.ref(line)); yield line
        del line; top[0] = max(top[0], sum(r() is not None for r in refs))
refs, top = [], [0]
got = run(main=False).call("slowest", feed(refs, top)).value
assert tuple(got) == ("/p96", 96), f"I got {got!r}."
assert top[0] <= 5, f"At one moment, {top[0]} of the 300 lines were in memory."`]
      ] }
  ],
  quiz: [
    { q: "Your program is slow. What do you do first?", a: ["Rewrite it in another language", "Measure where the time goes", "Add threads"], c: 1, why: "Otherwise you may spend a day speeding up something that takes 1% of the time." },
    { q: "What does `cumtime` tell you?", a: ["Time in the function and all that it calls", "Time in the function itself only", "The number of calls"], c: 0, why: "`main` always has the highest one. Look at `tottime` to find the real worker." },
    { q: "Why is `x in some_set` faster than `x in some_list`?", a: ["A set is sorted", "A set jumps to the right place, a list is searched from the start", "Sets are smaller"], c: 1, why: "For a list, twice as many items means twice the time. For a set it makes no difference." }
  ]
},
{
  id: "flask-pro", title: "Flask for larger apps", short: "Blueprints, factories and your own decorators", badge: "App architect",
  text: [
    "One file with forty views becomes a swamp. A `Blueprint` is a group of views that belong together, with an address in front: `Blueprint(\"notes\", __name__, url_prefix=\"/notes\")`. Put each in a file of its own, and register it in the app with `app.register_blueprint(notes)`.",
    "An app factory is a function that builds the app: `create_app(settings)`. Your tests make an app with an empty database, and the real server makes one with the real settings. Nothing is shared by accident. Settings live in `app.config`, and inside a view you reach them with `current_app.config`.",
    "What many views need goes in one place. Your own decorator can check a key before the view runs. Use `functools.wraps`, or Flask sees two views with the same name. `@app.errorhandler(404)` decides what every missing page looks like, and `@app.before_request` runs before each view. Passwords and keys come from the environment, and never from the code."
  ],
  example: R`from functools import wraps

from flask import Blueprint, Flask, current_app, request

shop = Blueprint("shop", __name__, url_prefix="/shop")


def staff_only(view):
    @wraps(view)
    def checked(*args, **kwargs):
        if request.args.get("pin") != current_app.config["PIN"]:
            return "Staff only.", 403
        return view(*args, **kwargs)

    return checked


@shop.get("/")
def front():
    return "<h1>Welcome</h1><a href='/shop/till'>The till</a>, <a href='/shop/till?pin=1234'>with a pin</a>, <a href='/attic'>the attic</a>"


@shop.get("/till")
@staff_only
def till():
    return "There is 120 euro in the till."


def create_app(pin):
    app = Flask(__name__)
    app.config["PIN"] = pin
    app.register_blueprint(shop)

    @app.errorhandler(404)
    def lost(error):
        return "<p>Nothing here. <a href='/shop/'>Back to the shop</a></p>", 404

    return app


app = create_app("1234")
print(app.url_map)`,
  note: "Open `/shop/` in the small browser. A pin in an address is only for this example. In real life, addresses end up in logs and histories.",
  exercises: [
    { id: "flask-pro-1", title: "An API with a key",
      task: "Finish `create_app(key)`. The blueprint `notes` lives under `/api/notes`. `GET` returns the list of notes, and `POST` with JSON `{\"text\": ...}` adds one and returns it with 201. Both only work with the right key in the header `X-Key`. Otherwise the answer is `{\"error\": \"wrong key\"}` with 401. Write the decorator `needs_key` for that. Every 404 answers `{\"error\": \"not found\"}`. Two apps from the factory must not share their notes.",
      starter: R`from functools import wraps

from flask import Blueprint, Flask, current_app, request

notes = Blueprint("notes", __name__, url_prefix="/api/notes")


def needs_key(view):
    # check the header X-Key before calling the view
    return view


@notes.get("")
@needs_key
def show():
    return []


def create_app(key):
    app = Flask(__name__)
    app.config["KEY"] = key
    app.config["NOTES"] = []
    return app


app = create_app("secret")

if __name__ == "__main__":
    visitor = app.test_client()
    head = {"X-Key": "secret"}
    print(visitor.post("/api/notes", json={"text": "Water the plants"}, headers=head).json)
    print(visitor.get("/api/notes", headers=head).json)
    print(visitor.get("/api/notes").json)
    print(visitor.get("/nowhere").json)
`,
      solution: R`from functools import wraps

from flask import Blueprint, Flask, current_app, request

notes = Blueprint("notes", __name__, url_prefix="/api/notes")


def needs_key(view):
    @wraps(view)
    def checked(*args, **kwargs):
        if request.headers.get("X-Key") != current_app.config["KEY"]:
            return {"error": "wrong key"}, 401
        return view(*args, **kwargs)

    return checked


@notes.get("")
@needs_key
def show():
    return current_app.config["NOTES"]


@notes.post("")
@needs_key
def add():
    note = {"text": request.get_json()["text"]}
    current_app.config["NOTES"].append(note)
    return note, 201


def create_app(key):
    app = Flask(__name__)
    app.config["KEY"] = key
    app.config["NOTES"] = []
    app.register_blueprint(notes)

    @app.errorhandler(404)
    def not_found(error):
        return {"error": "not found"}, 404

    return app


app = create_app("secret")

if __name__ == "__main__":
    visitor = app.test_client()
    head = {"X-Key": "secret"}
    print(visitor.post("/api/notes", json={"text": "Water the plants"}, headers=head).json)
    print(visitor.get("/api/notes", headers=head).json)
    print(visitor.get("/api/notes").json)
    print(visitor.get("/nowhere").json)`,
      hint: "The decorator returns an inner function with `@wraps(view)` above it. There you compare `request.headers.get(\"X-Key\")` with `current_app.config[\"KEY\"]`. Keep the notes in `app.config[\"NOTES\"]`, and not in a global list.",
      checks: [
        ["Adds and lists notes with the key", R`v = run(main=False).call("create_app", "k1").value.test_client(); h = {"X-Key": "k1"}
a = v.post("/api/notes", json={"text": "hi"}, headers=h)
assert (a.status_code, a.json) == (201, {"text": "hi"}), f"POST answered {a.status_code} and {a.get_data(as_text=True)[:80]!r}."
a = v.get("/api/notes", headers=h)
assert a.json == [{"text": "hi"}], f"GET answered {a.get_data(as_text=True)[:80]!r}."`],
        ["Refuses without the right key", R`v = run(main=False).call("create_app", "k1").value.test_client()
for h in ({}, {"X-Key": "secret"}):
    for a in (v.get("/api/notes", headers=h), v.post("/api/notes", json={"text": "x"}, headers=h)):
        assert (a.status_code, a.json) == (401, {"error": "wrong key"}), f"With the headers {h}, {a.request.method} answered {a.status_code}."
assert v.get("/api/notes", headers={"X-Key": "k1"}).json == [], "A refused POST still added a note."`],
        ["Answers 404 with JSON", R`a = run(main=False).call("create_app", "k").value.test_client().get("/nowhere")
assert (a.status_code, a.json) == (404, {"error": "not found"}), f"It answered {a.status_code} and {a.get_data(as_text=True)[:60]!r}."`],
        ["Two apps share nothing", R`r = run(main=False); a, b = (r.call("create_app", "k").value.test_client() for _ in "ab"); h = {"X-Key": "k"}
a.post("/api/notes", json={"text": "x"}, headers=h)
got = b.get("/api/notes", headers=h).json
assert got == [], f"A note from the first app shows up in the second: {got}."`]
      ] }
  ],
  quiz: [
    { q: "What is the main gain of an app factory?", a: ["The app runs faster", "You can make a fresh app with other settings, for example for tests", "You need fewer views"], c: 1, why: "Every test starts clean, and the real database stays out of it." },
    { q: "Why use `@wraps(view)` in your own decorator?", a: ["So that the view keeps its own name", "To catch errors", "It makes the check safer"], c: 0, why: "Without it, every decorated view is called `checked`, and Flask refuses the second one." },
    { q: "Where does the secret key of a real app belong?", a: ["In the code, with a comment", "In an environment variable or a secret store", "In the README"], c: 1, why: "Code is copied and shared, and Git never forgets." }
  ]
},
{
  id: "system-tests", title: "Testing the whole system", short: "From one function to a full visit", badge: "Quality boss",
  text: [
    "A unit test checks one piece alone. An integration test checks that pieces fit, such as your code and a real database. A system test, or end-to-end test, does what a person does: log in, add something, see it, log out. All the parts can work while the whole does not.",
    "Have many small tests, fewer in the middle, and a handful of full journeys, because those are slow and break easily. For a web app, `app.test_client()` is a good middle way: a visitor without a browser. For the outermost layer, a tool such as Playwright drives a real browser.",
    "Each test sets up its own world, and leaves nothing behind. A fixture with a fresh app and an empty database does both. A test that fails now and then, a flaky one, is worse than none, because people learn to ignore red. The usual causes are the clock, chance, the network, and tests that need each other."
  ],
  samples: [
    { title: "With a real browser", python: true, text: "Playwright opens Chromium, types and clicks. On your own computer: `pip install pytest-playwright`, and then `playwright install`.", code: R`from playwright.sync_api import Page, expect


def test_add_a_note(page: Page):
    page.goto("http://localhost:5000")
    page.get_by_label("Your note").fill("Buy milk")
    page.get_by_role("button", name="Save").click()
    expect(page.get_by_role("listitem")).to_have_text("Buy milk")` }
  ],
  example: R`import sqlite3

import pytest
from flask import Flask, request


def create_app(database=":memory:"):
    app = Flask(__name__)
    db = sqlite3.connect(database, check_same_thread=False)
    db.execute("CREATE TABLE IF NOT EXISTS notes (text TEXT)")

    @app.post("/notes")
    def add():
        db.execute("INSERT INTO notes VALUES (?)", (request.form["text"],))
        return "saved", 201

    @app.get("/notes")
    def show():
        return [text for (text,) in db.execute("SELECT text FROM notes")]

    return app


@pytest.fixture
def visitor():
    return create_app().test_client()


def test_starts_empty(visitor):
    assert visitor.get("/notes").json == []


def test_a_note_comes_back(visitor):
    assert visitor.post("/notes", data={"text": "it's milk"}).status_code == 201
    assert visitor.get("/notes").json == ["it's milk"]


def test_a_missing_text_is_refused(visitor):
    assert visitor.post("/notes", data={}).status_code == 400`,
  note: "The database is real, only it lives in memory. The apostrophe in the note is there on purpose: it would find a query that was glued together from strings.",
  exercises: [
    { id: "system-tests-1", title: "Test a full visit",
      task: "This little shop works. Write tests that visit it as customers do. They must all pass, and notice each of the four broken versions that the check puts in: a cart that forgets, a cart that all visitors share, a total that ignores the number, and an order that does not empty the cart. Always make the app with `create_app()`.",
      starter: R`import pytest
from flask import Flask, session

PRICES = {"tea": 3, "cake": 5}


def create_app():
    app = Flask(__name__)
    app.secret_key = "only for tests"

    @app.post("/cart/<item>")
    def add(item):
        if item not in PRICES:
            return {"error": "unknown item"}, 404
        cart = session.get("cart", {})
        session["cart"] = cart | {item: cart.get(item, 0) + 1}
        return session["cart"], 201

    @app.get("/cart")
    def show():
        cart = session.get("cart", {})
        return {"items": cart, "total": sum(PRICES[i] * n for i, n in cart.items())}

    @app.post("/order")
    def order():
        if not session.get("cart"):
            return {"error": "the cart is empty"}, 400
        session["cart"] = {}
        return {"status": "ordered"}

    return app


def test_a_new_cart_is_empty():
    visitor = create_app().test_client()
    assert visitor.get("/cart").json == {"items": {}, "total": 0}
`,
      solution: R`import pytest
from flask import Flask, session

PRICES = {"tea": 3, "cake": 5}


def create_app():
    app = Flask(__name__)
    app.secret_key = "only for tests"

    @app.post("/cart/<item>")
    def add(item):
        if item not in PRICES:
            return {"error": "unknown item"}, 404
        cart = session.get("cart", {})
        session["cart"] = cart | {item: cart.get(item, 0) + 1}
        return session["cart"], 201

    @app.get("/cart")
    def show():
        cart = session.get("cart", {})
        return {"items": cart, "total": sum(PRICES[i] * n for i, n in cart.items())}

    @app.post("/order")
    def order():
        if not session.get("cart"):
            return {"error": "the cart is empty"}, 400
        session["cart"] = {}
        return {"status": "ordered"}

    return app


@pytest.fixture
def app():
    return create_app()


def test_a_full_visit(app):
    visitor = app.test_client()
    for item in ["tea", "tea", "cake"]:
        assert visitor.post(f"/cart/{item}").status_code == 201
    assert visitor.get("/cart").json == {"items": {"tea": 2, "cake": 1}, "total": 11}
    assert visitor.post("/order").json == {"status": "ordered"}
    assert visitor.get("/cart").json == {"items": {}, "total": 0}
    assert visitor.post("/order").status_code == 400


def test_visitors_have_their_own_cart(app):
    ann, bob = app.test_client(), app.test_client()
    ann.post("/cart/tea")
    assert bob.get("/cart").json["items"] == {}


def test_unknown_item(app):
    assert app.test_client().post("/cart/car").status_code == 404`,
      hint: "One long journey finds three of the four: add tea twice, look at the total, order, and look again. For the shared cart you need two visitors of the same app: call `app.test_client()` twice.",
      checks: [
        ["Your tests pass", R`t = tests()
assert t.passed, "I could not find any tests. Their names must start with test_."
assert not t.failed, "The shop is correct, but some tests fail:\n" + t.out[-400:]`],
        ...[
          ["They notice a cart that forgets", "cart", "{item: 1}", "sum(PRICES[i] * n for i, n in cart.items())", "store()['cart'] = {}", "In the broken version, a new item replaces the whole cart. No test noticed."],
          ["They notice a shared cart", "shared", "cart | {item: cart.get(item, 0) + 1}", "sum(PRICES[i] * n for i, n in cart.items())", "store()['cart'] = {}", "In the broken version, all visitors have the same cart. No test noticed."],
          ["They notice a wrong total", "cart", "cart | {item: cart.get(item, 0) + 1}", "sum(PRICES[i] for i in cart)", "store()['cart'] = {}", "In the broken version, two teas cost as much as one. No test noticed."],
          ["They notice an order that keeps the cart", "cart", "cart | {item: cart.get(item, 0) + 1}", "sum(PRICES[i] * n for i, n in cart.items())", "pass", "In the broken version, the cart is still full after an order. No test noticed."]
        ].map(([label, kind, put, total, empty, sorry]) => [label, `t = tests('''
def create_app():
    app = Flask(__name__); app.secret_key = "x"; shared = {}
    def store(): return ${kind === "shared" ? "shared" : "session"}
    @app.post("/cart/<item>")
    def add(item):
        if item not in PRICES: return {"error": "unknown item"}, 404
        cart = store().get("cart", {}); store()["cart"] = ${put}
        return store()["cart"], 201
    @app.get("/cart")
    def show():
        cart = store().get("cart", {}); return {"items": cart, "total": ${total}}
    @app.post("/order")
    def order():
        if not store().get("cart"): return {"error": "the cart is empty"}, 400
        ${empty}
        return {"status": "ordered"}
    return app
''')
assert t.failed, "${sorry}"`])
      ] }
  ],
  quiz: [
    { q: "All unit tests pass, but nobody can log in. Which test was missing?", a: ["A system test of the log in", "More unit tests of each function", "A linter"], c: 0, why: "The parts work, but not together. One full journey would have shown it." },
    { q: "A test fails about once in twenty runs. What do you do?", a: ["Run it again until it passes", "Find out what differs: time, chance, order or network", "Delete it"], c: 1, why: "It may be pointing at a real bug. And a team that ignores red misses the next real one." },
    { q: "Why not only test with a full browser?", a: ["It is slow, and a failure does not tell where the bug is", "Browsers cannot be controlled", "It is not allowed"], c: 0, why: "Small tests are fast and point at the exact spot. Use a few large ones on top." }
  ]
},
{
  id: "documentation", title: "Documentation people read", short: "Docstrings, examples and a README", badge: "Explainer",
  text: [
    "Your code tells how. Documentation tells what for, and how to begin. Readers come with different needs: a first try, a certain task, an exact detail, or the reason behind a choice. Mix those, and nobody finds anything.",
    "A docstring starts with one line that says what the function does, such as `Return the price with tax.` After that come the arguments, what comes back, and which errors it raises, but only what the names and type hints do not say already. Tools such as Sphinx and MkDocs turn docstrings into a website.",
    "The danger is documentation that has gone stale. `doctest` helps: it runs the examples in your docstrings and compares the results. A README answers in this order: what is it, how does it look, how do I install it, and a first example that can be copied. Ask somebody who does not know the project to follow it, and keep silent while you watch."
  ],
  example: R`import doctest


def share(total, people):
    """Split an amount fairly, down to the cent.

    The first ones pay a cent more when it does not come out even.

    >>> share(10, 4)
    [2.5, 2.5, 2.5, 2.5]
    >>> share(10, 3)
    [3.34, 3.33, 3.33]
    >>> share(10, 0)
    Traceback (most recent call last):
        ...
    ValueError: there must be at least one person
    """
    if people < 1:
        raise ValueError("there must be at least one person")
    cents, extra = divmod(round(total * 100), people)
    return [(cents + (i < extra)) / 100 for i in range(people)]


doctest.run_docstring_examples(share, globals(), verbose=True, name="share")
help(share)`,
  note: "Change `3.34` in the docstring to `3.35`, and run it again. In a real project, `pytest --doctest-modules` runs all examples along with your tests.",
  exercises: [
    { id: "documentation-1", title: "Document it, with proof",
      task: "Nobody knows what this function does, except that it works. Find out, and write a docstring for it. The first line says what it does, and ends with a full stop. Then come at least three examples for `doctest`: a normal case, an edge, and the error. The examples have to be right. Leave the code as it is.",
      starter: R`import doctest


def shorten(text, limit):
    if limit < 4:
        raise ValueError("the limit must be at least 4")
    if len(text) <= limit:
        return text
    return text[: limit - 3].rstrip() + "..."


if __name__ == "__main__":
    print(shorten("The quick brown fox", 12))
    doctest.run_docstring_examples(shorten, globals(), verbose=True)
`,
      solution: R`import doctest


def shorten(text, limit):
    """Cut a text to at most limit characters, with three dots at the end.

    A text that fits comes back unchanged.

    >>> shorten("The quick brown fox", 12)
    'The quick...'
    >>> shorten("fox", 4)
    'fox'
    >>> shorten("fox", 2)
    Traceback (most recent call last):
        ...
    ValueError: the limit must be at least 4
    """
    if limit < 4:
        raise ValueError("the limit must be at least 4")
    if len(text) <= limit:
        return text
    return text[: limit - 3].rstrip() + "..."


if __name__ == "__main__":
    print(shorten("The quick brown fox", 12))
    doctest.run_docstring_examples(shorten, globals(), verbose=True)`,
      hint: "Write what you would type after `>>>`, and on the next line exactly what Python would show, with quotes around text. For an error: the line `Traceback (most recent call last):`, then `    ...`, then the last line of the error.",
      checks: [
        ["A clear first line", R`d = (run(main=False).vars["shorten"].__doc__ or "").strip()
assert d, "There is no docstring yet. It is the first thing in the function."
first = d.splitlines()[0]
assert first.endswith(".") and len(first.split()) >= 4 and len(first) < 90, f"The first line is {first!r}. Make it one short sentence with a full stop."`],
        ["Three examples, all of them right", R`import doctest, io
r = run(main=False); f = r.vars["shorten"]
found = [e for t in doctest.DocTestFinder().find(f, "shorten", globs=r.vars) for e in t.examples]
assert len(found) >= 3, f"I found {len(found)} examples. They start with >>> and a space."
out = []; runner = doctest.DocTestRunner(verbose=False)
for t in doctest.DocTestFinder().find(f, "shorten", globs=r.vars): runner.run(t, out=out.append)
assert not runner.failures, "An example is not right:\n" + "".join(out)[-300:]
assert any(e.exc_msg for e in found), "Show the error as well, with a limit that is too low."
assert any("..." in e.want and not e.exc_msg for e in found), "Show a text that is really cut."`],
        ["The code is still the same", R`r = run(main=False); got = [r.call("shorten", *a).value for a in (("abcdefgh", 6), ("ab cdefgh", 6), ("abc", 4))]
assert got == ["abc...", "ab...", "abc"], f"The function now returns {got}."`]
      ] }
  ],
  quiz: [
    { q: "Which first line of a docstring is best?", a: ["This function is a function for the tax.", "Return the price including tax.", "See the code."], c: 1, why: "It says what you get, in as few words as possible." },
    { q: "What does doctest do?", a: ["Writes docstrings", "Runs the examples in docstrings and compares the results", "Checks the spelling"], c: 1, why: "So examples cannot go stale without somebody noticing." },
    { q: "What should be near the top of a README?", a: ["The full history", "What it is, and a first example", "Every setting"], c: 1, why: "Visitors decide within half a minute whether this is for them." }
  ]
},
{
  id: "open-source", title: "Working on open source", short: "Forks, kind reviews and careful changes", badge: "Contributor",
  text: [
    "You cannot push to a project of somebody else. So you make a fork: your own copy on GitHub. You clone that, make a branch, push it to your fork, and open a pull request to the original. Your fork is called `origin`, and the original usually `upstream`. Meanwhile the original moves on, and you catch up with `git fetch upstream` and `git merge upstream/main`.",
    "Read CONTRIBUTING.md and the licence first. Start small: a mistake in the documentation, or an issue labelled `good first issue`. Say in the issue that you are working on it. Before you build something large, ask whether they want it. The people behind it are often volunteers, so be patient and kind.",
    "Once others use your code, a change can break theirs. Version numbers warn them. In `2.4.1`, the last number is for repairs, the middle one for additions, and the first one for changes that break something. Before you remove something, keep it working for a while with a `DeprecationWarning` that says what to use instead."
  ],
  exercises: [
    { id: "open-source-1", title: "Catch up, then contribute",
      git: { files: { "README.md": "A tool for bakers\n", "oven.py": "heat = 200\n" }, commits: ["First version"], remote: [], upstream: ["Support steam ovens", "Fix the timer"], review: { who: "Noor", wants: "docs.md", ask: "Great, thank you! Please describe it in docs.md too, then I can merge." } },
      task: "You have cloned your fork of a tool for bakers. The original has moved on. Add it as `upstream`, with the address `https://github.com/bakers/oven.git`, fetch it, and merge `upstream/main` into your `main`. Then contribute: on a branch `add-timer-sound`, add `sound.py`, commit, push, and open a pull request. Noor looks after the project. Read the review with `gh pr view`, do what it asks, and push again.",
      tasks: [
        ["Know the original as upstream", g => g.far?.url?.includes("bakers/oven")],
        ["Fetch it", g => !!g.far?.seen],
        ["Your main has the new commits", g => g.messages("main").includes("Fix the timer")],
        ["A pull request with sound.py, built on the newest version", g => !!g.pr && (g.commits[g.remote["add-timer-sound"]]?.files || {})["sound.py"] !== undefined && g.past(g.remote["add-timer-sound"]).includes(g.far.main)],
        ["Do what Noor asks, and push it", g => (g.commits[g.remote["add-timer-sound"]]?.files || {})["docs.md"] !== undefined]
      ],
      solution: `git remote add upstream https://github.com/bakers/oven.git
git fetch upstream
git merge upstream/main
git log --oneline
git switch -c add-timer-sound
echo "print('ding')" > sound.py
git add sound.py
git commit -m "Play a sound when the timer ends"
git push -u origin add-timer-sound
gh pr create --title "Play a sound when the timer ends"
gh pr view
echo "The timer says ding." > docs.md
git add docs.md
git commit -m "Describe the sound"
git push`,
      hint: "`fetch` only downloads. Your files change with `git merge upstream/main`, while you are on `main`. Make the branch after that, so that it starts from the newest version. The merge of your pull request is up to Noor, so you are done after the last push." },
    { id: "open-source-2", title: "Change without breaking",
      task: "Thousands of people use this function. The argument `wait` should be called `timeout` from now on. Make both work. The new name is `timeout`, still 10 by default. Whoever uses `wait=` still gets the right result, together with a `DeprecationWarning` that mentions `timeout`. Using both at once raises a `TypeError`. Calls such as `connect(\"x\", 5)` must go on working too, without a warning. Then set `VERSION` to the right next number after `2.4.1`: you add something, and nothing breaks.",
      starter: R`VERSION = "2.4.1"


def connect(host, wait=10):
    return f"{host}, giving up after {wait} seconds"


if __name__ == "__main__":
    print(connect("example.org"))
    print(connect("example.org", 5))
    print(connect("example.org", wait=3))
`,
      solution: R`import warnings

VERSION = "2.5.0"


def connect(host, timeout=None, *, wait=None):
    if wait is not None:
        if timeout is not None:
            raise TypeError("use timeout, and not wait as well")
        warnings.warn("wait is now called timeout", DeprecationWarning, stacklevel=2)
        timeout = wait
    if timeout is None:
        timeout = 10
    return f"{host}, giving up after {timeout} seconds"


if __name__ == "__main__":
    print(connect("example.org"))
    print(connect("example.org", 5))
    print(connect("example.org", wait=3))`,
      hint: "Give both arguments the default `None`, so that you can see which one was used. `warnings.warn(\"...\", DeprecationWarning, stacklevel=2)` points at the line of the caller. When something is added, the middle number goes up and the last one starts at 0.",
      checks: [
        ["Old and new calls work", R`import warnings
f = run(main=False).vars["connect"]
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    got = [f("x"), f("x", 5), f("x", timeout=0), f(host="x", timeout=7)]
assert got == [f"x, giving up after {n} seconds" for n in (10, 5, 0, 7)], f"I got {got}."
assert not w, "These calls are fine and should not warn."`],
        ["The old name warns", R`import warnings
f = run(main=False).vars["connect"]
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always"); got = f("x", wait=3)
assert got == "x, giving up after 3 seconds", f"With wait=3 I got {got!r}."
assert w and issubclass(w[0].category, DeprecationWarning), "There was no DeprecationWarning."
assert "timeout" in str(w[0].message), "The warning should say what to use instead."`],
        ["Both at once is an error", R`f = run(main=False).vars["connect"]
try: f("x", timeout=1, wait=2)
except TypeError: pass
else: raise AssertionError("With both, it should raise a TypeError.")`],
        ["The right version number", R`got = run(main=False).vars["VERSION"]
assert got == "2.5.0", f"VERSION is {got!r}. Something was added, and nothing breaks."`]
      ] }
  ],
  quiz: [
    { q: "What is a fork?", a: ["A branch in the original project", "Your own copy of the project on GitHub", "A quarrel between developers"], c: 1, why: "You can push to your copy, and offer the change with a pull request." },
    { q: "You remove a function that others use. Which version follows 1.8.3?", a: ["1.8.4", "1.9.0", "2.0.0"], c: 2, why: "Programs of others can break, so the first number goes up." },
    { q: "Somebody sends a good idea in poor code. What is the best review?", a: ["Reject it without a word", "Thank them, say what is good, and explain what has to change and why", "Rewrite it silently"], c: 1, why: "Kind and concrete words bring people back. Many maintainers began that way." }
  ]
},
{
  id: "recommender", project: true, title: "What should I watch?", short: "Project: a recommender like the big ones", badge: "Tastemaker",
  text: [
    "Shops, music and video apps all do it: people who liked this also liked that. The idea is simple. Find people whose taste resembles yours, and see what they liked that you have not seen.",
    "Ratings are a table with a row for each person and a column for each film. A gap means not seen. Some people are generous and others are strict, so first subtract everyone's own average. What is left says: more, or less, than usual for you."
  ],
  steps: [
    "`load(filename)` reads the CSV with `user`, `film` and `stars`, and returns the table: a row per user, a column per film, `NaN` for gaps. If somebody rated a film twice, the last one counts.",
    "`likeness(table)` returns a table of users by users with the cosine similarity: `a·b / (|a|·|b|)`, of the ratings minus each user's own average, with 0 for the gaps. Where a length is 0, the likeness is 0.",
    "`predict(table, user, film)` takes the other users who rated the film and have a likeness above 0. It returns the user's own average, plus the average of their differences from their own averages, weighted by likeness. Without such users, it is just the user's own average.",
    "`recommend(table, user, n)` returns the titles of the `n` films that the user has not rated with the highest predictions, best first."
  ],
  exercises: [
    { id: "recommender-1", title: "Build the recommender", points: 70,
      files: { "stars.csv": "user,film,stars\nAda,Alien,5\nAda,Heat,4\nAda,Up,1\nSam,Alien,5\nSam,Heat,5\nSam,Up,2\nSam,Dune,5\nSam,Frozen,1\nNoor,Up,5\nNoor,Frozen,5\nNoor,Alien,1\nNoor,Heat,2\nNoor,Dune,2\nKim,Alien,4\nKim,Up,2\nKim,Dune,3\nKim,Dune,5\nKim,Frozen,2\nBo,Heat,3\nBo,Up,3\n" },
      task: "Finish the four functions. NumPy and pandas are enough, and no loop is needed for the likeness.",
      starter: R`import numpy as np
import pandas as pd


def load(filename):
    pass


def likeness(table):
    pass


def predict(table, user, film):
    pass


def recommend(table, user, n=3):
    pass


if __name__ == "__main__":
    table = load("stars.csv")
    print(table)
    print(likeness(table).round(2))
    print("For Ada:", recommend(table, "Ada"))
`,
      solution: R`import numpy as np
import pandas as pd


def load(filename):
    df = pd.read_csv(filename).drop_duplicates(["user", "film"], keep="last")
    return df.pivot(index="user", columns="film", values="stars")


def differences(table):
    return table.sub(table.mean(axis=1), axis=0)


def likeness(table):
    values = differences(table).fillna(0).to_numpy()
    lengths = np.linalg.norm(values, axis=1)
    lengths[lengths == 0] = 1
    values = values / lengths[:, None]
    return pd.DataFrame(values @ values.T, index=table.index, columns=table.index)


def predict(table, user, film):
    average = table.loc[user].mean()
    ratings = differences(table)[film].drop(user).dropna()
    weights = likeness(table).loc[user, ratings.index]
    weights = weights[weights > 0]
    if weights.empty:
        return average
    return average + (ratings[weights.index] * weights).sum() / weights.sum()


def recommend(table, user, n=3):
    row = table.loc[user]
    unseen = row[row.isna()].index
    return sorted(unseen, key=lambda film: predict(table, user, film), reverse=True)[:n]


if __name__ == "__main__":
    table = load("stars.csv")
    print(table)
    print(likeness(table).round(2))
    print("For Ada:", recommend(table, "Ada"))`,
      hint: "`df.pivot(index=\"user\", columns=\"film\", values=\"stars\")` makes the table, once the doubles are gone. `table.sub(table.mean(axis=1), axis=0)` subtracts each row's own average. If you first divide every row by its length, then `values @ values.T` gives all the likenesses at once.",
      checks: [
        ["Loads the table", R`t = run(main=False).call("load", "stars.csv").value
assert t.shape == (5, 5), f"The table is {t.shape[0]} by {t.shape[1]}. It should be 5 by 5."
assert t.loc["Kim", "Dune"] == 5, "Kim rated Dune twice. The last one counts."
assert t.isna().sum().sum() == 6, "Where somebody has not rated a film, there should be a gap."`],
        ["Works out who is alike", R`import pandas as pd, numpy as np
r = run(main=False); n = float("nan")
t = pd.DataFrame({"x": [5, 4, 1, 3], "y": [1, 2, 5, 3], "z": [n, n, 3, n]}, index=list("abcd"))
s = r.call("likeness", t).value
assert abs(s.loc["a", "b"] - 1) < 1e-9, f"5 and 1 against 4 and 2: the same taste, so 1. I got {s.loc['a', 'b']:.2f}."
assert abs(s.loc["a", "c"] + 1) < 1e-9, f"The opposite taste should be -1. I got {s.loc['a', 'c']:.2f}."
assert s.loc["a", "d"] == 0 and not s.isna().any().any(), "Somebody who gives everything a 3 resembles nobody: 0, and no gaps."`],
        ["Predicts a rating", R`import pandas as pd
r = run(main=False); n = float("nan")
t = pd.DataFrame({"x": [5, 4, 1], "y": [1, 2, 5], "z": [n, 6, 3]}, index=list("abc"))
got = r.call("predict", t, "a", "z").value
assert abs(got - 5) < 1e-9, f"Only b resembles a, and gave 2 more than usual. a's average is 3, so 5. I got {got}."
t.loc["b", "z"] = n
got = r.call("predict", t, "a", "z").value
assert abs(got - 3) < 1e-9, f"When nobody alike has seen it, use the user's own average, 3. I got {got}."`],
        ["Recommends what is new", R`r = run(main=False); t = r.call("load", "stars.csv").value
got = r.call("recommend", t, "Ada", 3).value
assert list(got) == ["Dune", "Frozen"], f"For Ada I got {got}. Only what Ada has not rated, best first."
got = r.call("recommend", t, "Bo", 1).value
assert len(got) == 1 and got[0] in ("Alien", "Dune", "Frozen"), f"For Bo, with n=1, I got {got}."`]
      ] }
  ],
  extra: "Keep going: what do you recommend to somebody who has rated nothing yet? That is called the cold start. And think about what happens to a person who only ever sees more of the same."
},
{
  id: "level-4-test", test: true, title: "Level test", short: "Sixteen questions on this level", badge: "Advanced passed", pass: 13,
  text: [
    "This covers the Advanced level. You need 13 out of 16 to pass, and you can take it as often as you like.",
    "Take your time with the questions on models. The tempting answer is often the one that would mislead you in real life."
  ],
  exercises: [],
  quiz: [
    { q: "What does this print?", code: R`a = np.array([[1, 2], [3, 4]])
print(a.sum(axis=0))`, a: ["[3 7]", "[4 6]", "10"], c: 1, why: "`axis=0` goes down the rows, so there is one sum for each column." },
    { q: "Which line gives the names of everyone over 30?", a: ["`df.loc[df[\"age\"] > 30, \"name\"]`", "`df[\"name\"] > 30`", "`df.age(30).name`"], c: 0, why: "First the rows, by a mask, and then the column." },
    { q: "In a column of prices, 5% are gaps. What do you do first?", a: ["Fill in 0", "Find out why they are missing", "Delete the column"], c: 1, why: "If only expensive items lack a price, both filling and deleting change your answer." },
    { q: "How do you get the average price per category?", a: ["`df.groupby(\"category\")[\"price\"].mean()`", "`df[\"price\"].mean(\"category\")`", "`df.sort_values(\"category\").mean()`"], c: 0, why: "Split by category, take the price, and average each group." },
    { q: "After a merge you have more rows than orders. What is the likely cause?", a: ["Gaps in the orders", "The key occurs more than once in the other table", "The files are in another order"], c: 1, why: "Each order is repeated for every match." },
    { q: "A bar chart shows 98 against 100, and one bar is ten times as high. What is wrong?", a: ["The axis does not start at 0", "The colours", "Nothing"], c: 0, why: "The lengths of bars are compared, so a cut axis misleads." },
    { q: "An experiment gives p = 0.4. What may you say?", a: ["There is no effect", "This data does not show that there is one", "There is a 40% chance that it works"], c: 1, why: "No proof of an effect is not proof that there is none. Perhaps you need more data." },
    { q: "What is the right order?", a: ["Scale all data, split, train", "Split, learn the scaling from the training rows, train", "Train, split, scale"], c: 1, why: "The test rows have to stay unseen, also for the scaler. A pipeline takes care of that." },
    { q: "Your model scores 100% on the test. What do you think?", a: ["Finished", "Look for a leak", "Add more layers"], c: 1, why: "Real problems are hardly ever that easy. Often a feature gives away the answer." },
    { q: "A test for a rare disease finds 9 of 10 ill people, and also worries 90 healthy ones. What is right?", a: ["High recall, low precision", "Low recall, high precision", "Both are high"], c: 0, why: "Recall is 9 of 10. Precision is 9 of 99, so most alarms are false." },
    { q: "What does the learning rate do in a neural network?", a: ["It sets how large each step is", "It counts the layers", "It is the share of right answers"], c: 0, why: "Too small takes forever, and too large never settles." },
    { q: "What does this print, more or less?", code: R`async def wait(n):
    await asyncio.sleep(n)

start = time.perf_counter()
await asyncio.gather(wait(1), wait(3), wait(2))
print(round(time.perf_counter() - start))`, a: ["1", "3", "6"], c: 1, why: "They wait together, and the slowest one takes 3 seconds." },
    { q: "A calculation must use all eight cores. What do you take?", a: ["`asyncio`", "`ThreadPoolExecutor`", "`ProcessPoolExecutor`"], c: 2, why: "Each process has a Python of its own, and runs on its own core." },
    { q: "A report takes 60 seconds. The profiler says that 57 of them are spent in `load()`. What now?", a: ["Look at `load()` only", "Speed up all functions a little", "Buy a faster computer"], c: 0, why: "Everything else together takes 3 seconds. Even at zero, nobody would notice." },
    { q: "Why does `create_app()` help with testing?", a: ["Every test gets a fresh app of its own", "Tests are no longer needed", "It starts a browser"], c: 0, why: "Tests that share nothing cannot spoil each other." },
    { q: "Your library is at 3.2.5. You repair a bug, and nothing else changes. What is next?", a: ["3.2.6", "3.3.0", "4.0.0"], c: 0, why: "The last number is for repairs." }
  ]
}
];
LEVEL4.forEach(l => COURSE.push({ level: 4, ...l }));
