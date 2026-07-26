# Blog Admin System

文章管理系統（Blog Admin SPA）。

## 開發框架與工具版本

- Node.js: v22.14.0
- Angular CLI / Angular: 19.2.x
- Angular Material: 19.2.x（azure-blue 主題）
- 測試框架：Karma + Jasmine（Angular CLI 預設）

## 建置 / 執行指令

```bash
npm install       # 安裝依賴
npm start         # 等同 ng serve，開發模式，http://localhost:4200
npm run build     # 等同 ng build，正式建置輸出到 dist/blog-admin
npm test          # 等同 ng test，執行單元測試（Karma + Jasmine）
```

## 登入測試帳號

登入為模擬行為，無串接後端。輸入任意符合格式的 Email（例如 `test@example.com`）與 6 碼以上密碼即可登入成功。

## 專案結構

```
src/app/
├── core/            # 全域 Service（AuthService）、Guard（authGuard / guestGuard / unsavedChangesGuard）、Model
├── auth/            # 登入模組（LoginComponent），loadChildren 延遲載入
├── article/         # 文章功能模組：ArticleService、Resolver、列表/表單/單列元件，loadChildren 延遲載入
└── shared/          # 共用元件（ConfirmDialogComponent，刪除確認 / 離開未儲存表單共用同一個對話框）
```

## 功能對照 PDF 需求

- **登入頁**：Email + Password 表單（`Validators.required` / `Validators.email` / `minLength(6)`），登入狀態存 `localStorage`，模擬登入成功導向文章列表。已登入者再訪問 `/login` 會被 `guestGuard` 導回 `/articles`。
- **文章列表**：標題／作者／建立時間、依標題搜尋（防抖 300ms）、分頁、編輯、刪除（`MatDialog` 二次確認）。
- **新增／編輯文章**：Reactive Form，標題／內容（必填）、標籤（checkbox 複選）、發佈狀態（radio：draft / published）；編輯畫面由路由 Resolver 在進頁前預先取得資料並預填表單。

## 設計理念與補充說明

- **Standalone Components + 函式化路由**：未使用 NgModule，`app.routes.ts` 以 `loadChildren` 延遲載入 `auth` 與 `article` 兩個功能區塊；所有 Guard（`authGuard`、`guestGuard`、`unsavedChangesGuard`）與 Resolver（`articleResolver`）皆為函式化寫法（`CanActivateFn` / `CanDeactivateFn` / `ResolveFn`）。
- **假資料層**：`ArticleService` 以記憶體內建陣列 + `BehaviorSubject` 作為單一資料來源，`list/getById/create/update/delete` 皆用 `delay()` 模擬網路延遲；**注意重新整理瀏覽器後文章資料會回到初始種子資料**（沒有寫入 `localStorage` 或後端，登入狀態則會保留）。
- **文章列表資料流**：搜尋（防抖+去重）、分頁、手動刷新（刪除後 / 錯誤重試）三個來源合併成一個 `computed` signal，透過 `toObservable()` 橋接進 RxJS，用 `switchMap` 統一發送查詢——新的查詢條件進來會自動取消尚未完成的舊請求，避免快速操作時舊資料蓋掉新資料的競態問題；刪空當頁最後一筆時會自動退回上一頁。
- **表單複用**：`ArticleFormComponent` 同時處理新增與編輯，依路由是否帶 `:id` 判斷模式；標籤以 `FormArray` + checkbox 呈現固定標籤清單，發布狀態以 `mat-radio-group` 呈現；編輯資料由 `articleResolver` 於進入路由前預先取得，避免「先看到空表單再補資料」的畫面閃爍。
- **未儲存變更保護**：`unsavedChangesGuard`（`CanDeactivate`）在表單 `dirty` 時攔截離開（不論是按「取消」或瀏覽器返回），開啟與刪除文章共用的 `ConfirmDialogComponent` 二次確認；成功儲存後會先 `markAsPristine()` 再導頁，避免導頁瞬間被自己攔下來。
- **UX 細節**：列表/表單皆有 loading 狀態、空清單提示、**請求失敗的錯誤狀態與重試按鈕**；新增/更新/刪除完成後以 `MatSnackBar` 提示；登入後 `AppComponent` 以 `mat-sidenav` 呈現左側選單（目前僅「文章管理」一項，為未來擴充多功能模組預留）+ 頂部 toolbar 顯示使用者 email 與登出按鈕，登入頁則不顯示這層外殼。
- **加分項目落地**：所有元件皆設定 `ChangeDetectionStrategy.OnPush`；路由層級 lazy loading；loading / 錯誤提示 / 空資料提示三種 UX 狀態皆已實作；完整涵蓋 Guard、Resolver、Service、關鍵元件的單元測試，共 36 個測試，`ng test` 全數通過。
- **困難點**：最新版 Angular CLI 要求的 Node.js 版本（`22.22.3+`）高於目前環境的 `v22.14.0`，因此專案採用 Angular 19（仍符合作業要求的 16 以上）。Angular Material 的對話框、漣漪效果等動畫需要額外啟用，因此加上 `provideAnimationsAsync()` 與 `@angular/animations` 依賴（`ng add @angular/material` 預設不會自動加這個）。另外文章列表原本在搜尋／分頁／刪除後都各自獨立發送請求，彼此不會取消，在真實網路延遲不固定的情況下有資料錯亂的風險（race condition：後發的請求可能比先發的更早回來，畫面就會被過期資料蓋掉），因此改用 `switchMap` 把搜尋、分頁、刷新三個來源合併成一條 pipeline，確保新的查詢一定會取消尚未完成的舊請求。
