/* =========================================================
   MAX BRIDGE
========================================================= */

const maxApp =
  window.WebApp || null;


const maxUser =
  maxApp?.initDataUnsafe?.user || null;


console.log(
  "MAX Bridge:",
  maxApp
);


if (maxApp) {

  console.log(
    "MAX platform:",
    maxApp.platform
  );

  console.log(
    "MAX version:",
    maxApp.version
  );

  console.log(
    "MAX device:",
    maxApp.deviceName
  );

  console.log(
    "MAX user:",
    maxUser
  );

}


/* =========================================================
   ОСНОВНЫЕ ДАННЫЕ
========================================================= */

const monthNames = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь"
];


const monthNamesGenitive = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря"
];


const shiftRoman = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV"
};


/*
  Базовый график:

  19.09.2026 = II смена
  20.09.2026 = I смена
  21.09.2026 = IV смена
  22.09.2026 = III смена
*/

const shiftCycle = [
  2,
  1,
  4,
  3
];


const referenceDate =
  new Date(
    2026,
    8,
    19,
    12,
    0,
    0
  );


let selectedShift =
  Number(
    localStorage.getItem(
      "gbrSelectedShift"
    )
  ) || 2;


const currentDate =
  new Date();


let currentMonth =
  currentDate.getMonth();


let currentYear =
  currentDate.getFullYear();


let selectedDate =
  null;


let selectedEditStatus =
  null;


let edits =
  JSON.parse(
    localStorage.getItem(
      "gbrEdits"
    ) || "{}"
  );


/* =========================================================
   ЭЛЕМЕНТЫ
========================================================= */

const calendarGrid =
  document.getElementById(
    "calendarGrid"
  );


const monthTitle =
  document.getElementById(
    "monthTitle"
  );


const selectedDateTitle =
  document.getElementById(
    "selectedDateTitle"
  );


const selectedShiftBadge =
  document.getElementById(
    "selectedShiftBadge"
  );


const selectedDateDescription =
  document.getElementById(
    "selectedDateDescription"
  );


const commentPreview =
  document.getElementById(
    "commentPreview"
  );


const todayLabel =
  document.getElementById(
    "todayLabel"
  );


const editDayBtn =
  document.getElementById(
    "editDayBtn"
  );


/* =========================================================
   MAX STATUS
========================================================= */

function renderMaxStatus() {

  const status =
    document.getElementById(
      "maxStatus"
    );


  const userText =
    document.getElementById(
      "maxUser"
    );


  if (!maxApp) {

    status.textContent =
      "Открыто вне MAX";


    userText.textContent =
      "MAX Bridge недоступен";

    return;

  }


  status.textContent =
    "Подключено к MAX · " +
    (
      maxApp.platform ||
      "неизвестная платформа"
    );


  if (maxUser) {

    const name =
      [
        maxUser.first_name,
        maxUser.last_name
      ]
      .filter(Boolean)
      .join(" ");


    userText.textContent =
      name
        ? "Пользователь: " + name
        : "Пользователь MAX подключён";

  }
  else {

    userText.textContent =
      "MAX подключён, данные пользователя не переданы";

  }

}


/* =========================================================
   ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
========================================================= */

function pad(value) {

  return String(value)
    .padStart(2, "0");

}


function toDateKey(date) {

  return (
    date.getFullYear() +
    "-" +
    pad(date.getMonth() + 1) +
    "-" +
    pad(date.getDate())
  );

}


function normalizeDate(date) {

  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    12,
    0,
    0
  );

}


function daysBetween(
  dateA,
  dateB
) {

  const a =
    normalizeDate(dateA);


  const b =
    normalizeDate(dateB);


  return Math.round(
    (a - b) /
    (
      1000 *
      60 *
      60 *
      24
    )
  );

}


/* =========================================================
   РАСЧЁТ СМЕН
========================================================= */

function getShiftForDate(date) {

  const difference =
    daysBetween(
      date,
      referenceDate
    );


  let index =
    difference % 4;


  if (index < 0) {
    index += 4;
  }


  return shiftCycle[index];

}


/* =========================================================
   СЕГОДНЯ
========================================================= */

function isToday(date) {

  const now =
    new Date();


  return (
    date.getFullYear() ===
      now.getFullYear() &&

    date.getMonth() ===
      now.getMonth() &&

    date.getDate() ===
      now.getDate()
  );

}


/* =========================================================
   ФОРМАТ ДАТЫ
========================================================= */

function formatDateLong(date) {

  return (
    date.getDate() +
    " " +
    monthNamesGenitive[
      date.getMonth()
    ] +
    " " +
    date.getFullYear()
  );

}


/* =========================================================
   ПРАВКИ
========================================================= */

function getEdit(date) {

  const key =
    toDateKey(date);


  return edits[key] || null;

}


function saveEdits() {

  localStorage.setItem(
    "gbrEdits",
    JSON.stringify(edits)
  );

}


/* =========================================================
   СТАТУСЫ
========================================================= */

function getStatusText(status) {

  const texts = {

    off:
      "Выходной",

    short:
      "Короткая смена",

    extra:
      "Дополнительная смена",

    vacation:
      "🏝 Отпуск",

    sick:
      "Больничный",

    custom:
      "Своя отметка"

  };


  return texts[status] || "";

}


/* =========================================================
   КНОПКИ СМЕН
========================================================= */

function renderShiftButtons() {

  document
    .querySelectorAll(
      ".shift-btn"
    )
    .forEach(
      button => {

        const shift =
          Number(
            button.dataset.shift
          );


        button
          .classList
          .toggle(
            "active",
            shift ===
              selectedShift
          );

      }
    );


  document
    .getElementById(
      "settingsShiftText"
    )
    .textContent =
      shiftRoman[
        selectedShift
      ] +
      " смена";

}


/* =========================================================
   КАЛЕНДАРЬ
========================================================= */

function renderCalendar() {

  renderShiftButtons();


  monthTitle.textContent =
    monthNames[
      currentMonth
    ] +
    " " +
    currentYear;


  calendarGrid.innerHTML =
    "";


  const firstDay =
    new Date(
      currentYear,
      currentMonth,
      1,
      12
    );


  let firstWeekDay =
    firstDay.getDay();


  if (
    firstWeekDay === 0
  ) {

    firstWeekDay = 7;

  }


  const startOffset =
    firstWeekDay - 1;


  const startDate =
    new Date(
      currentYear,
      currentMonth,
      1 - startOffset,
      12
    );


  for (
    let i = 0;
    i < 42;
    i++
  ) {

    const date =
      new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate() + i,
        12
      );


    const button =
      document.createElement(
        "button"
      );


    button.className =
      "day-cell";


    button.textContent =
      date.getDate();


    const sameMonth =
      date.getMonth() ===
      currentMonth;


    if (!sameMonth) {

      button.classList.add(
        "other-month"
      );

    }


    const weekDay =
      date.getDay();


    if (
      weekDay === 0 ||
      weekDay === 6
    ) {

      button.classList.add(
        "weekend-day"
      );

    }


    const baseShift =
      getShiftForDate(date);


    const edit =
      getEdit(date);


    if (
      sameMonth &&
      baseShift ===
        selectedShift
    ) {

      button.classList.add(
        "work-day"
      );

    }


    if (edit) {

      button.classList.add(
        "status-" +
        edit.status
      );


      if (
        edit.comment &&
        edit.comment.trim()
      ) {

        button.classList.add(
          "has-comment"
        );

      }

    }


    if (isToday(date)) {

      button.classList.add(
        "today"
      );

    }


    if (
      selectedDate &&
      toDateKey(
        selectedDate
      ) ===
      toDateKey(date)
    ) {

      button.classList.add(
        "selected"
      );

    }


    button.addEventListener(
      "click",
      () => {

        selectedDate =
          new Date(date);


        if (!sameMonth) {

          currentMonth =
            date.getMonth();

          currentYear =
            date.getFullYear();

        }


        renderCalendar();

        renderSelectedDate();

      }
    );


    calendarGrid.appendChild(
      button
    );

  }

}


/* =========================================================
   ВЫБРАННЫЙ ДЕНЬ
========================================================= */

function renderSelectedDate() {

  if (!selectedDate) {

    selectedDateTitle
      .textContent =
      "Выберите дату";


    selectedShiftBadge
      .textContent =
      "";


    selectedDateDescription
      .textContent =
      "Нажмите на день в календаре";


    commentPreview
      .textContent =
      "";


    todayLabel.style.display =
      "none";


    editDayBtn.disabled =
      true;


    return;

  }


  editDayBtn.disabled =
    false;


  const shift =
    getShiftForDate(
      selectedDate
    );


  const edit =
    getEdit(
      selectedDate
    );


  selectedDateTitle
    .textContent =
    formatDateLong(
      selectedDate
    );


  selectedShiftBadge
    .textContent =
    shiftRoman[shift] +
    " смена";


  todayLabel.style.display =
    isToday(
      selectedDate
    )
      ? "inline-block"
      : "none";


  if (edit) {

    selectedDateDescription
      .textContent =
      getStatusText(
        edit.status
      );


    commentPreview
      .textContent =
      edit.comment
        ? edit.comment
        : "";


    return;

  }


  if (
    shift ===
    selectedShift
  ) {

    selectedDateDescription
      .textContent =
      "Ваш рабочий день (24 часа)";


    const nextShiftDate =
      new Date(
        selectedDate
      );


    nextShiftDate.setDate(
      nextShiftDate.getDate() +
      4
    );


    commentPreview
      .textContent =
      "Следующая смена: " +
      formatDateLong(
        nextShiftDate
      );

  }
  else {

    selectedDateDescription
      .textContent =
      "Работает " +
      shiftRoman[shift] +
      " смена";


    commentPreview
      .textContent =
      "Для выбранной " +
      shiftRoman[
        selectedShift
      ] +
      " смены это выходной день";

  }

}


/* =========================================================
   ВЫБОР СМЕНЫ
========================================================= */

document
  .querySelectorAll(
    ".shift-btn"
  )
  .forEach(
    button => {

      button.addEventListener(
        "click",
        () => {

          selectedShift =
            Number(
              button.dataset.shift
            );


          localStorage.setItem(
            "gbrSelectedShift",
            selectedShift
          );


          renderCalendar();

          renderSelectedDate();

        }
      );

    }
  );


/* =========================================================
   МЕСЯЦЫ
========================================================= */

document
  .getElementById(
    "prevMonth"
  )
  .addEventListener(
    "click",
    () => {

      currentMonth--;


      if (
        currentMonth < 0
      ) {

        currentMonth = 11;

        currentYear--;

      }


      renderCalendar();

    }
  );


document
  .getElementById(
    "nextMonth"
  )
  .addEventListener(
    "click",
    () => {

      currentMonth++;


      if (
        currentMonth > 11
      ) {

        currentMonth = 0;

        currentYear++;

      }


      renderCalendar();

    }
  );


// Keep normal taps and keyboard behavior; touch gestures reuse the existing controls.
const calendarGestureArea = calendarGrid.closest(".calendar-card");
let calendarTouch = null;
let suppressCalendarClick = false;

function cancelCalendarTouch() {
  if (calendarTouch) clearTimeout(calendarTouch.timer);
  calendarTouch = null;
}

calendarGestureArea.addEventListener("pointerdown", (event) => {
  if (event.isPrimary) suppressCalendarClick = false;
  if (event.pointerType !== "touch") return;
  if (!event.isPrimary) {
    cancelCalendarTouch();
    return;
  }

  const day = event.target.closest(".day-cell");
  if (event.target.closest("button") && !day) return;

  cancelCalendarTouch();
  const touch = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    held: false,
    timer: null
  };
  calendarTouch = touch;

  if (day) {
    touch.timer = setTimeout(() => {
      if (calendarTouch !== touch) return;
      touch.held = true;
      day.click();
      suppressCalendarClick = true;
      editDayBtn.click();
    }, 500);
  }
});

window.addEventListener("pointermove", (event) => {
  const touch = calendarTouch;
  if (touch?.id !== event.pointerId || touch.held) return;
  if (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 10) {
    clearTimeout(touch.timer);
  }
});

window.addEventListener("pointerup", (event) => {
  const touch = calendarTouch;
  if (touch?.id !== event.pointerId) return;

  cancelCalendarTouch();
  if (touch.held) return;
  const dx = event.clientX - touch.x;
  const dy = event.clientY - touch.y;
  if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    suppressCalendarClick = true;
    document.getElementById(dx < 0 ? "nextMonth" : "prevMonth").click();
  }
});

window.addEventListener("pointercancel", (event) => {
  if (calendarTouch?.id === event.pointerId) cancelCalendarTouch();
});
window.addEventListener("blur", cancelCalendarTouch);

calendarGestureArea.addEventListener("click", (event) => {
  if (!suppressCalendarClick || event.detail === 0 || !event.target.closest(".day-cell")) return;
  suppressCalendarClick = false;
  event.preventDefault();
  event.stopImmediatePropagation();
}, true);

calendarGestureArea.addEventListener("contextmenu", (event) => {
  if (event.target.closest(".day-cell") && (calendarTouch || suppressCalendarClick)) {
    event.preventDefault();
  }
});


monthTitle.addEventListener(
  "click",
  () => {

    document
      .getElementById(
        "monthSelect"
      )
      .value =
      currentMonth;


    document
      .getElementById(
        "yearInput"
      )
      .value =
      currentYear;


    openModal(
      "datePickerModal"
    );

  }
);


document
  .getElementById(
    "goToDateBtn"
  )
  .addEventListener(
    "click",
    () => {

      currentMonth =
        Number(
          document
            .getElementById(
              "monthSelect"
            )
            .value
        );


      currentYear =
        Number(
          document
            .getElementById(
              "yearInput"
            )
            .value
        );


      closeModal(
        "datePickerModal"
      );


      renderCalendar();

    }
  );


/* =========================================================
   СЕГОДНЯ
========================================================= */

document
  .getElementById(
    "todayBtn"
  )
  .addEventListener(
    "click",
    () => {

      const now =
        new Date();


      currentMonth =
        now.getMonth();


      currentYear =
        now.getFullYear();


      selectedDate =
        new Date(now);


      renderCalendar();

      renderSelectedDate();

    }
  );


/* =========================================================
   МОДАЛЬНЫЕ ОКНА
========================================================= */

function openModal(id) {

  document
    .getElementById(id)
    .classList
    .remove("hidden");

}


function closeModal(id) {

  document
    .getElementById(id)
    .classList
    .add("hidden");

}


document
  .querySelectorAll(
    ".close-modal"
  )
  .forEach(
    button => {

      button.addEventListener(
        "click",
        () => {

          closeModal(
            button.dataset.close
          );

        }
      );

    }
  );


document
  .querySelectorAll(
    ".modal"
  )
  .forEach(
    modal => {

      modal.addEventListener(
        "click",
        event => {

          if (
            event.target ===
            modal
          ) {

            modal
              .classList
              .add("hidden");

          }

        }
      );

    }
  );


/* =========================================================
   РЕДАКТИРОВАНИЕ ДНЯ
========================================================= */

editDayBtn.addEventListener(
  "click",
  () => {

    if (!selectedDate) {
      return;
    }


    selectedEditStatus =
      null;


    document
      .querySelectorAll(
        ".status-list button"
      )
      .forEach(
        button => {

          button
            .classList
            .remove(
              "selected-status"
            );

        }
      );


    const edit =
      getEdit(
        selectedDate
      );


    if (edit) {

      selectedEditStatus =
        edit.status;


      const activeButton =
        document.querySelector(
          `[data-status="${edit.status}"]`
        );


      if (activeButton) {

        activeButton
          .classList
          .add(
            "selected-status"
          );

      }


      document
        .getElementById(
          "dayComment"
        )
        .value =
        edit.comment || "";

    }
    else {

      document
        .getElementById(
          "dayComment"
        )
        .value =
        "";

    }


    document
      .getElementById(
        "editDateLabel"
      )
      .textContent =
      formatDateLong(
        selectedDate
      );


    openModal(
      "editDayModal"
    );

  }
);


document
  .querySelectorAll(
    ".status-list button"
  )
  .forEach(
    button => {

      button.addEventListener(
        "click",
        () => {

          document
            .querySelectorAll(
              ".status-list button"
            )
            .forEach(
              item => {

                item
                  .classList
                  .remove(
                    "selected-status"
                  );

              }
            );


          button
            .classList
            .add(
              "selected-status"
            );


          selectedEditStatus =
            button.dataset.status;

        }
      );

    }
  );


document
  .getElementById(
    "saveDayBtn"
  )
  .addEventListener(
    "click",
    () => {

      if (!selectedDate) {
        return;
      }


      if (
        !selectedEditStatus
      ) {

        alert(
          "Выберите тип изменения"
        );

        return;

      }


      const key =
        toDateKey(
          selectedDate
        );


      edits[key] = {

        status:
          selectedEditStatus,

        comment:
          document
            .getElementById(
              "dayComment"
            )
            .value
            .trim()

      };


      saveEdits();


      closeModal(
        "editDayModal"
      );


      renderCalendar();

      renderSelectedDate();

    }
  );


document
  .getElementById(
    "resetDayBtn"
  )
  .addEventListener(
    "click",
    () => {

      if (!selectedDate) {
        return;
      }


      const key =
        toDateKey(
          selectedDate
        );


      delete edits[key];


      saveEdits();


      closeModal(
        "editDayModal"
      );


      renderCalendar();

      renderSelectedDate();

    }
  );


/* =========================================================
   ОТПУСК
========================================================= */

document
  .getElementById(
    "vacationBtn"
  )
  .addEventListener(
    "click",
    () => {

      const startDate =
        selectedDate
          ? new Date(
              selectedDate
            )
          : new Date();


      document
        .getElementById(
          "vacationStart"
        )
        .value =
        toDateKey(
          startDate
        );


      const endDate =
        new Date(
          startDate
        );


      endDate.setDate(
        endDate.getDate() +
        13
      );


      document
        .getElementById(
          "vacationEnd"
        )
        .value =
        toDateKey(
          endDate
        );


      updateVacationDaysInfo();


      openModal(
        "vacationModal"
      );

    }
  );


const vacationStart =
  document.getElementById(
    "vacationStart"
  );


const vacationEnd =
  document.getElementById(
    "vacationEnd"
  );


vacationStart.addEventListener(
  "change",
  updateVacationDaysInfo
);


vacationEnd.addEventListener(
  "change",
  updateVacationDaysInfo
);


function parseInputDate(value) {

  if (!value) {
    return null;
  }


  const parts =
    value.split("-");


  return new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2]),
    12
  );

}


function updateVacationDaysInfo() {

  const start =
    parseInputDate(
      vacationStart.value
    );


  const end =
    parseInputDate(
      vacationEnd.value
    );


  const info =
    document.getElementById(
      "vacationDaysInfo"
    );


  if (
    !start ||
    !end
  ) {

    info.textContent =
      "Выберите даты";

    return;

  }


  if (
    end < start
  ) {

    info.textContent =
      "Дата окончания раньше даты начала";

    return;

  }


  const count =
    daysBetween(
      end,
      start
    ) + 1;


  info.textContent =
    "🏝 Период: " +
    count +
    " дней · " +
    formatDateLong(
      start
    ) +
    " — " +
    formatDateLong(
      end
    );

}


/* =========================================================
   ДОБАВИТЬ ОТПУСК
========================================================= */

document
  .getElementById(
    "applyVacationBtn"
  )
  .addEventListener(
    "click",
    () => {

      const start =
        parseInputDate(
          vacationStart.value
        );


      const end =
        parseInputDate(
          vacationEnd.value
        );


      if (
        !start ||
        !end
      ) {

        alert(
          "Выберите даты отпуска"
        );

        return;

      }


      if (
        end < start
      ) {

        alert(
          "Дата окончания должна быть позже даты начала"
        );

        return;

      }


      const comment =
        document
          .getElementById(
            "vacationComment"
          )
          .value
          .trim();


      const cursor =
        new Date(start);


      while (
        cursor <= end
      ) {

        const key =
          toDateKey(
            cursor
          );


        edits[key] = {

          status:
            "vacation",

          comment:
            comment

        };


        cursor.setDate(
          cursor.getDate() +
          1
        );

      }


      saveEdits();


      currentMonth =
        start.getMonth();


      currentYear =
        start.getFullYear();


      selectedDate =
        new Date(start);


      closeModal(
        "vacationModal"
      );


      renderCalendar();

      renderSelectedDate();

    }
  );


/* =========================================================
   УДАЛИТЬ ОТПУСК ЗА ПЕРИОД
========================================================= */

document
  .getElementById(
    "removeVacationBtn"
  )
  .addEventListener(
    "click",
    () => {

      const start =
        parseInputDate(
          vacationStart.value
        );


      const end =
        parseInputDate(
          vacationEnd.value
        );


      if (
        !start ||
        !end
      ) {

        alert(
          "Выберите период"
        );

        return;

      }


      if (
        end < start
      ) {

        alert(
          "Дата окончания должна быть позже даты начала"
        );

        return;

      }


      const cursor =
        new Date(start);


      let removedCount =
        0;


      while (
        cursor <= end
      ) {

        const key =
          toDateKey(
            cursor
          );


        if (
          edits[key] &&
          edits[key].status ===
            "vacation"
        ) {

          delete edits[key];

          removedCount++;

        }


        cursor.setDate(
          cursor.getDate() +
          1
        );

      }


      saveEdits();


      currentMonth =
        start.getMonth();


      currentYear =
        start.getFullYear();


      selectedDate =
        new Date(start);


      closeModal(
        "vacationModal"
      );


      renderCalendar();

      renderSelectedDate();


      if (
        removedCount === 0
      ) {

        alert(
          "В выбранном периоде отпуск не найден"
        );

      }
      else {

        alert(
          "Отпуск удалён. Дней: " +
          removedCount
        );

      }

    }
  );


/* =========================================================
   НАСТРОЙКИ
========================================================= */

document
  .getElementById(
    "settingsBtn"
  )
  .addEventListener(
    "click",
    () => {

      renderMaxStatus();

      openModal(
        "settingsModal"
      );

    }
  );


const notificationToggle =
  document.getElementById(
    "notificationToggle"
  );


notificationToggle.checked =
  localStorage.getItem(
    "gbrNotifications"
  ) === "true";


notificationToggle
  .addEventListener(
    "change",
    () => {

      localStorage.setItem(
        "gbrNotifications",
        notificationToggle.checked
      );

    }
  );


/* =========================================================
   ВРЕМЕННЫЕ КНОПКИ
========================================================= */

document
  .getElementById(
    "listBtn"
  )
  .addEventListener(
    "click",
    () => {

      alert(
        "Раздел «Список» добавим следующим этапом."
      );

    }
  );


document
  .getElementById(
    "statsBtn"
  )
  .addEventListener(
    "click",
    () => {

      alert(
        "Статистику добавим следующим этапом."
      );

    }
  );


document
  .getElementById(
    "moreBtn"
  )
  .addEventListener(
    "click",
    () => {

      renderMaxStatus();

      openModal(
        "settingsModal"
      );

    }
  );


/* =========================================================
   ЗАПУСК
========================================================= */

function init() {

  renderMaxStatus();

  renderCalendar();

  renderSelectedDate();

}


init();