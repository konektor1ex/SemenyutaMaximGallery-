/* Счётчик посещений.
   GitHub Pages — чистый статический хостинг, поэтому уникальных посетителей
   считаем через GoatCounter (бесплатно, без персональных данных, без cookie).

   Как включить:
   1. Зарегистрируйтесь на https://www.goatcounter.com (бесплатно).
   2. Скопируйте свой код сайта (вида "my-site" из адреса my-site.goatcounter.com).
   3. Впишите его в GOATCOUNTER_CODE ниже.
   4. В углу страницы появится ссылка «посещения» — она ведёт на статистику,
      где видны уникальные посетители за месяц и за всё время.
*/

const GOATCOUNTER_CODE = "konektor1ex";

(function () {
  if (!GOATCOUNTER_CODE) return;

  // счётчик (уникальные посетители + просмотры)
  const script = document.createElement("script");
  script.dataset.goatcounter = "https://" + GOATCOUNTER_CODE + ".goatcounter.com/count";
  script.src = "https://gc.zgo.at/count.js";
  script.async = true;
  document.head.appendChild(script);

  // незаметная ссылка в правом нижнем углу на статистику
  const link = document.createElement("a");
  link.className = "counter";
  link.href = "https://" + GOATCOUNTER_CODE + ".goatcounter.com";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "посещения";
  document.body.appendChild(link);
})();
