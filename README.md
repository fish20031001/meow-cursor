# 喵標

一群會追著滑鼠游標跑的貓，有 Windows 桌面版和網頁版。

![喵標的畫面](docs/preview.png)

一共有 12 隻：黑貓、橘貓、三花貓、賓士貓、灰貓、白貓、虎斑貓、暹羅貓、乳牛貓、藍貓、摺耳貓、豹貓。每隻的體型、走路方式和脾氣都不一樣。

## 牠們會做什麼

- 追著游標跑，停下來時會洗臉、伸懶腰、打瞌睡
- 丟出毛線球，牠們會一起搶
- 一直戳同一隻，牠會生氣
- 在空白處連點兩下，全部一起打滾
- 用力甩滑鼠，牠們會頭暈

## Windows 桌面版

1. 到這個專案的 [Releases](../../releases) 下載 `MeowCursor-Setup` 安裝檔。
2. 雙擊安裝，貓就會出現在桌面上。
3. 從右下角的系統匣圖示打開設定，可以選貓、調大小、開關叫聲。

`Ctrl+Alt+M` 可以隨時讓貓休息或回來。Windows 10 2004 以上的版本，可以設定截圖時不拍到貓。

安裝檔沒有數位簽章，Windows 可能會跳出「Windows 已保護您的電腦」。

喵標只會讀取游標的位置，以及滑鼠主鍵是否按著。它不讀鍵盤輸入，設定只存在你的電腦裡。

## 網頁版

用瀏覽器打開 `index.html` 就能玩。頁面下方可以複製一段程式碼，貼到自己的網站。

## 自己打包

需要 Node.js。

```sh
cd windows
npm install
npm start        # 直接執行
npm run dist     # 打包 Windows 安裝檔
```

貓的造型和動作都寫在 `index.html`。改完後在 `windows` 裡執行 `npm run cat`，桌面版就會跟著更新。

## 來源

靈感來自 Bitan 的 [Cat cursor](http://catcursor.space/)。這裡的貓、動畫和程式碼都是重新製作的，與原作者無關。

字型是 [Huninn 粉圓](https://github.com/justfont/Huninn)，採用 [SIL Open Font License 1.1](windows/app/huninn-OFL.txt)。
