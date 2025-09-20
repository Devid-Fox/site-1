# Product Requirements Document for ЧГУ Проекты

## App Overview
- Name: ЧГУ Проекты
- Tagline: Регистрация проектов и их руководителей
- Category: productivity_utility
- Visual Style: Minimalist Utility (e.g. Things, Bear, Notion)

## Workflow

Пользователь открывает Главную → при необходимости нажимает «Войти/Регистрация» (системная аутентификация). С Главной выбирает «Проекты» → видит список → «Добавить проект» → заполняет форму → выбирает руководителя из селектора (или заранее создаёт его в разделе «Руководители») → сохраняет. При необходимости редактирует/удаляет записи. «Контакты» и «О программе» доступны без входа. Иконка «Приоритет 2030» всегда ведёт на внешний сайт.

## Navigation

Navigation Pattern: hub_and_spoke

### Screens

#### Главная (main)


Экран-хаб с 4 карточками по центру: «Проекты», «Руководители», «Контакты», «О программе». В левом верхнем углу текст «Чеченский государственный университет», под ним кликабельная иконка «Приоритет 2030» (открывает https://priority2030.ru). В правом верхнем углу кнопки «Войти» и «Регистрация». Карточки крупные, доступны с клавиатуры, поддержка стрелок/Enter; на мобильном — тап. При клике на защищённые разделы без сессии открывается системный экран входа.


#### Проекты (main)
🔒 Requires Authentication

Список проектов (название, краткое описание, руководитель). Поиск по названию. Кнопка «Добавить проект». Действия по строке: «Редактировать», «Удалить». Тап/клик открывает модальный редактор.


#### Редактор проекта (modal)
🔒 Requires Authentication

Форма: Название (обязательно), Описание, Даты (начало/окончание, опц.), Руководитель (селектор из списка руководителей), Контакты проекта (email/телефон, опц.). Кнопки: «Сохранить», «Отмена». При сохранении — валидация и уведомление об успехе/ошибке.


#### Руководители (main)
🔒 Requires Authentication

Список руководителей (ФИО, должность, email/тел.). Поиск по ФИО. Кнопка «Добавить руководителя». Действия по строке: «Редактировать», «Удалить».


#### Редактор руководителя (modal)
🔒 Requires Authentication

Форма: ФИО (обязательно), Должность, Email, Телефон. Отображение связанных проектов (только чтение). Кнопки: «Сохранить», «Отмена».


#### Контакты (main)


Статическая страница с контактами подразделений/ответственных (email, телефон), ссылками на сайт университета и на https://priority2030.ru. Простой блок обратной связи (ссылка mailto).


#### О программе (main)


Краткая информация о цели реестра, связке с инициативой «Приоритет 2030», ссылки на внешние ресурсы. Без авторизации.


## Potentially Relevant Utility Functions

### getAuth

Potential usage: Проверка статуса аутентификации и получение userId для защищённых операций.

Look at the documentation for this utility function and determine whether or not it is relevant to the app's requirements.


----------------------------------

### getBaseUrl

Potential usage: Построение корректных абсолютных ссылок при необходимости (например, для последующего шеринга страниц).

Look at the documentation for this utility function and determine whether or not it is relevant to the app's requirements.







## Resources
- Приоритет 2030 — официальный сайт (other): https://priority2030.ru/





## Development Considerations

- Follow iOS Human Interface Guidelines for consistent native experience
- Ensure touch targets are at least 44x44 points
- Implement iOS navigation gestures (swipe back, pull to refresh)
- Use native iOS UI components and behaviors (action sheets, alerts, haptics)
- Optimize for iPhone screen sizes (including notch/Dynamic Island)
- Handle both portrait and landscape orientations if appropriate
- Request device permissions only when needed with clear explanations
- Support iOS accessibility features (VoiceOver, Dynamic Type)
- Consider iOS-specific features like widgets, App Clips, or Shortcuts if relevant