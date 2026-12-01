# Haru · Ứng dụng Windows học tiếng Hàn

Học từ video YouTube: nghe từng câu, điền từ còn thiếu, kiểm tra đáp án và lưu từ mới để ôn lại. Giao diện tiếng Việt, dữ liệu học lưu trên máy.

## Mở ứng dụng

Giải nén `release/Haru-Portable-0.9.10.zip`, giữ nguyên thư mục **HaruData** bên cạnh **Haru.exe**, rồi mở Haru.exe trên Windows 10/11 x64. Không cần cài Node.js hay .NET. Bản phát triển chưa có chữ ký số và chưa được đưa lên Microsoft Store. Bản mới dùng tiếp dữ liệu và lịch ôn từ các bản trước; lần chạy portable đầu tiên sẽ sao chép dữ liệu cũ nếu thư mục mới chưa có learning.json, không ghi đè dữ liệu đã có.

## Cách học

1. Chọn **Thêm bài học**, dán link YouTube có phụ đề tiếng Hàn rồi chọn **Tạo bài học**.
2. Phụ đề tự chọn và cuộn theo thời gian phát, kể cả khi tua video. **Dừng cuối câu để điền** lên lịch tạm dừng sớm khoảng 0,2 giây (rút ngắn cho câu rất ngắn), có tính tốc độ phát và lấy mẫu 25 ms để giảm lấn tiếng câu sau; **Tự sang câu khi đúng** phát tiếp sau khi kiểm tra đúng, không cần bấm câu kế. Tắt tùy chọn dừng hoặc dùng **Phụ đề đầy đủ** để xem liên tục. Hai tùy chọn được lưu trên máy. Chế độ thử thách ẩn nhiều từ hơn; ô điền trong phụ đề cũng được che để tránh lộ đáp án.
3. Trong **Cài đặt**, nhập Key và Region từ tài nguyên **Microsoft Translator** trên Azure. Trở lại bài học, chọn **Dịch Hàn–Việt** để dịch phụ đề. Không có khóa dịch vẫn học bằng phụ đề gốc, bản dịch tự nhập hoặc bài mẫu.
4. Bấm vào từ **gạch chân trong câu** hoặc dấu **+** trong khung **Từ vựng trong câu** để mở thẳng hộp lưu từ. Hộp lưu gợi ý nghĩa ngoại tuyến từ bộ NIKL; với dạng có trợ từ/đuôi chia, có thể gợi ý dạng từ điển để bạn đối chiếu. Chọn nghĩa đúng ngữ cảnh hoặc nhập nghĩa, rồi **Lưu từ mới**. Từ vẫn được lưu theo dạng bạn nhập, kèm câu và mốc video. Không cần khóa dịch. Có **Tra thêm trực tuyến** nếu bộ từ chưa có nghĩa phù hợp. Bạn cũng có thể gõ từ vào ô tra ngay phía trên video. Kết quả không chuyển trang; video tạm dừng, câu đang làm và nội dung đã điền vẫn giữ nguyên. Dùng **Lưu nghĩa này** hoặc **Thêm vào sổ** để lưu kèm ngữ cảnh của bài học. Có nút **Naver** và **Papago** ngay cạnh ô tra. Đóng kết quả bằng nút X để tiếp tục học. Từ cần điền vẫn được che ở câu, khung từ vựng, danh sách đã lưu và ngữ cảnh trong hộp lưu từ cho tới khi trả lời đúng hoặc chọn **Xem đáp án**. Đáp án, nội dung đang điền dở và kết quả được lưu riêng theo bài/câu/độ khó trong `learning.json`. Quay lại câu đã đúng hoặc đã xem đáp án giữ nguyên câu đầy đủ và có thể bấm từ để xem nghĩa. Câu đã làm không tự nhảy đi khi quay lại. Chỉ **Làm lại câu** mới xóa ô điền/kết quả của câu ở độ khó hiện tại và che đáp án. Bản cũ đã có lịch sử đúng/xem đáp án cũng được mở lại đầy đủ ở độ khó cơ bản; dữ liệu cũ không lưu chính xác các lần điền sai hay độ khó nên không thể phục hồi các thông tin đó.
5. Mở **Ôn tập flashcard → Điền từ trong câu** (mặc định). App che các lần xuất hiện của từ trong câu ví dụ; nhập đúng dạng trong câu, gồm trợ từ/đuôi chia nếu có, rồi bấm Enter hoặc **Kiểm tra từ**. Đúng sẽ giãn lịch ôn 1, 3, 7, 14, 30, 60 ngày; sai hoặc **Xem đáp án** sẽ ôn lại sau 10 phút. Lịch được lưu ngay khi chấm, bấm **Từ tiếp theo** để chuyển thẻ. Có thể chọn **Lật thẻ** để tự đánh giá. Nếu câu không có dạng từ nhận diện chắc chắn (ví dụ một số dạng bất quy tắc), app dùng lật thẻ cho từ đó. Chế độ **Việt → Hàn** hiện nghĩa tiếng Việt để bạn gõ đúng từ tiếng Hàn đã lưu, rồi nhấn Enter hoặc Kiểm tra từ. Nút **Gợi ý chữ đầu** hoặc phím **Ctrl + H** hiện âm tiết đầu trong chế độ Việt → Hàn; từ chỉ có một âm tiết hiện phụ âm đầu. Gợi ý tự ẩn khi chuyển thẻ và lịch ôn chỉ cập nhật sau khi chấm. Đáp án và ví dụ hiện sau khi chấm. Phím **Ctrl + J** tương đương **Xem đáp án** trong Việt → Hàn và Điền từ trong câu, ghi nhận chưa nhớ và hẹn ôn sau 10 phút. Sau khi chấm đúng, sai hoặc xem đáp án, dùng **Ctrl + L** để nghe phát âm rồi **Enter** để chuyển từ tiếp theo. Phím nghe hoạt động khi nút Nghe phát âm xuất hiện. Phím này cũng dùng sau khi tự đánh giá ở chế độ Lật thẻ. Lịch ôn cập nhật như các chế độ khác. Kiểu ôn được ghi nhớ. Mở **Danh sách từ** để tìm theo tiếng Hàn hoặc nghĩa Việt và **Bỏ ôn** từ đã thuộc. Dùng **Sổ từ → Tạo sổ** để gom từ theo chủ đề. Chọn từ đã lưu, chọn sổ riêng để xem và ôn từ đến hạn trong sổ, hoặc bấm **Luyện cả sổ** để ôn cả từ chưa tới hạn. Từ đã bỏ ôn vẫn nằm trong tab **Đã bỏ ôn**. Một từ có thể nằm trong nhiều sổ và dùng chung lịch ôn. **Ôn ngẫu nhiên** cho phép tick nhiều sổ rồi trộn thẻ, mỗi từ chỉ xuất hiện một lần. Có thể chọn **Chỉ ôn từ đến hạn**. Từ đã bỏ ôn nằm ngoài lượt trộn. Trong **Từ vựng chủ đề**, nút **Đưa vào sổ flashcard** lưu nhóm khớp bộ lọc vào sổ mới hoặc sổ có sẵn. Danh sách mặc định đưa mức cao lên trước. Dùng **Sắp xếp** để trở về thứ tự trong sổ. Lọc theo hạn ôn và **Mức ghi nhớ** (từng mức từ 0 đến 6 hoặc nhóm **Mức cao (4–6)**), sau đó tick nhiều từ hoặc chọn tất cả từ đang hiển thị để **Bỏ ôn** một lượt. Từ vẫn nằm trong Sổ từ vựng. Trong **Đã bỏ ôn**, bạn có thể đưa một hoặc nhiều từ trở lại lịch cũ.
6. Từ lưu từ bài YouTube có nút **Nghe trong video** ở **Sổ từ vựng** và khi ôn. Trình phát mở đúng mốc câu, tự dừng cuối đoạn và có nút nghe lại. Trong bài điền từ, câu gốc được ẩn ở hộp video để tránh lộ đáp án; mở/đóng video giữ nguyên câu trả lời. **Mở đoạn trên YouTube** dùng được khi video không cho nhúng (trình duyệt mở đúng mốc bắt đầu, không tự dừng). Mã video/mốc câu được lưu kèm từ và đi theo bản sao lưu, vẫn dùng được sau khi xóa bài học. Từ cũ được bổ sung mốc video từ bài gốc còn trong thư viện, không thay đổi lịch ôn. Video cần Internet và có thể không còn truy cập được nếu chủ video xóa hoặc hạn chế quyền xem.

Ứng dụng chấm theo chính tả sau khi chuẩn hóa Unicode, dấu câu và khoảng trắng ở đầu/cuối; không tự chấp nhận từ đồng nghĩa. Từ được lưu theo dạng xuất hiện trong câu, bạn có thể sửa thành dạng từ điển khi thêm từ. Lịch flashcard là lịch giãn cách cố định theo mức ghi nhớ, chưa dùng thuật toán FSRS hay SM-2.

## Tra từ, xuất tài liệu và tìm video

- Mục **Tra từ** ưu tiên **Naver Hàn–Việt** hoặc **Papago**. Chọn nguồn rồi gõ từ, bấm **Tra nghĩa**; lựa chọn nguồn được ghi nhớ. Hai nút mở trực tiếp từng nguồn vẫn có sẵn. **Nguồn tra bổ sung** chứa bộ từ NIKL ngoại tuyến, Wiktionary và Microsoft Translator (khi có khóa); không tự gọi Wiktionary cho mọi lần tra.
- Trong **Góc học tập**, tra qua Naver/Papago mở cửa sổ có thanh lưu từ; bên dưới ô tra của bài học vẫn có gợi ý nghĩa NIKL ngoại tuyến. Video tạm dừng, câu và nội dung đã điền giữ nguyên. Khi lấy nghĩa về, ngữ cảnh và mốc video được giữ theo câu lúc mở trang, kể cả khi từ được lưu qua biểu mẫu tra từ.
- Cửa sổ **Naver/Papago** có phần **Từ để ôn**, **Nghĩa đã chọn** và nút **Thêm vào sổ từ** của Haru. Bấm **Thêm vào sổ từ** để Haru tự lấy nghĩa đầu tiên của đúng mục từ Naver hoặc bản dịch Papago đang hiển thị. Muốn lấy nghĩa khác, bôi đen phần đó hoặc bấm **Lấy nghĩa bôi đen**. Có thể nhập/dán nghĩa thủ công và sửa từ cần lưu. Trên trang cũng có menu chuột phải để dùng phần bôi đen làm từ hoặc nghĩa. Haru mở biểu mẫu điền sẵn để bạn kiểm tra và chọn **Lưu vào sổ flashcard**. Sổ đang chọn trong màn hình ôn được điền sẵn nếu có. Chọn **Tạo sổ mới**, đặt tên rồi bấm **Tạo sổ và lưu từ** để tạo sổ và thêm từ trong một bước. **Lưu từ mới** đưa từ vào sổ chung, sổ đã chọn và lịch ôn ngay (mức 0). Với từ đã lưu, bạn có thể thêm vào sổ khác và giữ nguyên nghĩa, mức nhớ, lịch ôn. Nguồn Naver/Papago và URL đi kèm từ, bản dịch Papago được ghi rõ là dịch máy. Nếu từ đã có, app chặn lưu trùng và giữ lịch ôn cũ. Haru lấy văn bản đang hiển thị trên trang tra. Nếu chưa lấy được nghĩa, bạn có thể đổi nguồn hoặc nhập nghĩa vào thanh công cụ. Nội dung tra được gửi đến Naver/Papago, trang web chạy trong WebContentsView riêng, không có bridge hay quyền truy cập dữ liệu Haru.
- Trong **Sổ từ vựng**, chọn **Word**, **PDF** hoặc **Excel**. Tệp `.docx` và `.xlsx` chỉnh sửa được; PDF dùng giấy A4, có tiếng Hàn và dấu tiếng Việt. Xuất các từ đang hiển thị theo bộ lọc tìm kiếm. Tài liệu gồm nghĩa, câu gốc, dịch câu và ghi chú; Excel thêm nguồn bài học và lịch ôn.
- Trong **Thư viện bài học**, nhập từ khóa vào **Tìm video YouTube**. Cửa sổ YouTube trong ứng dụng có thể tìm và xem video. Mở video mong muốn rồi bấm **Dùng video này** để đưa link sang hộp tạo bài học. Nội dung YouTube chạy trong WebContentsView riêng, không có preload hay quyền truy cập bridge của ứng dụng.

Nghĩa từ Wiktionary có nguồn trích dẫn và liên kết bài gốc; nội dung theo giấy phép CC BY-SA của Wiktionary. Từ khóa tra cứu được gửi tới Wiktionary; từ khóa video được gửi tới YouTube. Xuất tài liệu thực hiện cục bộ, không gửi sổ từ ra dịch vụ ngoài.

## Từ vựng theo chủ đề

Mục **Từ vựng chủ đề** có **10.051 từ không trùng chính tả**, thuộc **39 chủ đề**: Đồ ăn (304), Đồ uống (54), Nhà hàng/nấu ăn, Gia đình, Công việc, Trường học, Y tế, Du lịch/đi lại, Văn hóa, Công nghệ, Tính cách, Thời tiết… Dữ liệu lấy từ bản JSON toàn bộ **한국어기초사전 / Từ điển tiếng Hàn cơ sở**, Viện Quốc ngữ Hàn Quốc (NIKL), mốc 2026-10-19. Haru chọn các mục sơ cấp/trung cấp có nghĩa tiếng Việt và ví dụ thật, gộp chính tả trùng và dịch nhãn chủ đề/từ loại. Không nhân bản một từ để tăng số lượng và không tự tạo câu mẫu hàng loạt.

Mỗi từ có nghĩa/định nghĩa Việt, từ loại, trình độ, câu ví dụ gốc tiếng Hàn, và các kết hợp thường gặp hoặc ghi chú khi nguồn có. Bấm **Cách dùng & nghĩa khác** để xem thêm nghĩa, mẫu câu và ghi chú gốc. Tất cả 10.051 từ đều có ví dụ; 9.769 từ có mẫu kết hợp hoặc ghi chú. Ví dụ và ghi chú nguồn giữ nguyên tiếng Hàn; phần nghĩa cả câu được dịch riêng khi bạn xem tới, ghi rõ nguồn dịch máy và lưu trong tệp cá nhân. Cùng chính tả nhưng khác nghĩa được chọn theo đúng chủ đề (ví dụ 차 là trà trong Đồ uống, mắt/tuyết của 눈 ở các nhóm tương ứng).

Nguồn chữ và bộ dữ liệu thích nghi theo **CC BY-SA 2.0 KR**; xem `data/LICENSE-SOURCE.txt`. Phát âm dùng giọng Windows, không sao chép âm thanh/hình ảnh của từ điển. Bộ dữ liệu: `data/vocabulary.json` (khoảng 17 MB), có checksum SHA-256; nằm trong bản đóng gói và được sao chép thành `HaruData/vocabulary.json`. Xem danh mục ngoại tuyến không cần API key hay Internet.

Gõ tên chủ đề có dấu hoặc không dấu (`đồ ăn`, `do uong`), từ tiếng Hàn (`커피`) hoặc nghĩa Việt để lọc; có lọc sơ cấp/trung cấp. Hiển thị 30 từ mỗi trang để không tải hàng nghìn thẻ vào màn hình. **Lưu cả nhóm** lưu mọi từ phù hợp bộ lọc trong nhóm, kể cả các trang khác, trừ từ đã có. Nghĩa, ví dụ, ghi chú và nguồn đi cùng từ khi lưu và xuất Word/PDF/Excel. Từ đã có được giữ nguyên nghĩa/lịch ôn; từ mới vào mức 0 và sẵn sàng ôn ngay.

## Tra từng từ trong ví dụ và nghĩa cả câu

Trong **Sổ từ vựng**, **Từ vựng chủ đề** và **Ôn tập flashcard**, bấm vào từ gạch chân chấm hoặc rê chuột khoảng 0,35 giây để mở hộp nghĩa ngay tại câu. Bộ NIKL ngoại tuyến được ưu tiên, có gợi ý dạng từ điển cho trợ từ/đuôi chia phổ biến. Bấm **Dịch nhanh từ này** nếu cần dịch máy một từ chưa có nghĩa phù hợp; kết quả ghi rõ nguồn và cần đối chiếu ngữ cảnh. Có nút X hoặc phím Escape để đóng; thao tác không chuyển trang hay làm mất phần đang điền. Ô trống của bài ôn không mở nghĩa đáp án trước khi chấm.

- **Sổ từ vựng / Từ vựng chủ đề:** hiển thị **Nghĩa cả câu** dưới câu Hàn. Chỉ tải các câu đang xem tới, không tự dịch cả bộ 10.051 từ. Bản dịch bạn nhập/sẵn có được giữ ưu tiên.
- **Ôn tập:** nghĩa cả ví dụ chỉ xuất hiện **sau khi bấm kiểm tra**, dù đúng hay sai; **Xem đáp án** cũng hiện nghĩa cả câu. Kiểu lật thẻ hiện sau **Đã nhớ / Chưa nhớ**. Hình ảnh vẫn chỉ hiện khi đúng/Đã nhớ. Nếu bài dùng một câu ví dụ khác câu gốc đã lưu, app dịch đúng câu đang hiển thị, không ghép nhầm bản dịch của câu khác.
- Câu chưa có bản dịch: dùng **Microsoft Translator** nếu đã cấu hình khóa; nếu chưa có khóa, dùng [API MyMemory](https://mymemory.translated.net/doc/spec.php) không cần đăng ký. MyMemory miễn phí 5.000 ký tự/ngày cho truy cập ẩn danh, theo [hạn mức công bố](https://mymemory.translated.net/doc/usagelimits.php); dịch vụ có thể giới hạn hoặc tạm lỗi. App ghi rõ **Dịch máy**, báo lỗi và có **Thử dịch lại**, không lấy thông báo lỗi làm nghĩa câu.
- Bản dịch mới gửi nội dung câu/từ được yêu cầu đến nhà cung cấp dịch. Không gửi khóa Microsoft sang MyMemory. Bản đã dịch đọc lại ngoại tuyến; không gửi lên lại mỗi lần ôn. Dịch phụ đề toàn bài YouTube vẫn dùng luồng Microsoft riêng như trước.
- Bản dịch của ví dụ được lưu trong **HaruData/example-translations.json**. Với từ trong sổ, nghĩa câu còn được lưu vào `contextTranslation` trong **learning.json** để đi theo sao lưu JSON, tài liệu xuất và lịch sử tự động. Gói chuyển máy/portable chứa cả tệp nghĩa ví dụ để dùng tiếp trên máy khác.

## Hình ảnh trong flashcard

Sau khi trả lời đúng trong **Điền từ trong câu**, hoặc chọn **Đã nhớ** ở kiểu lật thẻ, app mới mở khung **Hình ảnh ghi nhớ** cùng từ Hàn, nghĩa Việt và câu ví dụ. Trước khi trả lời, sau khi chỉ lật thẻ, trả lời sai, **Xem đáp án** hoặc **Chưa nhớ** đều không hiện ảnh. Thư viện chỉ được tải khi có kết quả đúng; không gọi dịch vụ tìm ảnh hay tạo ảnh bên ngoài.

Có **231 mẫu liên tưởng** được chọn và ghép nghĩa từ OpenMoji 16.0.0 (230 SVG gốc không chỉnh sửa), dùng ngoại tuyến. App ưu tiên nghĩa Việt đã lưu để phân biệt các từ đồng âm như 눈 (mắt/tuyết), 차 (trà/xe). Đây là minh họa gợi nhớ, không phải mọi từ trong bộ 10.051 từ đều có ảnh tự động. Với từ chưa có hình hoặc hình không khớp nghĩa, chọn **Chọn hình** và tìm trong thư viện, hoặc **Ảnh từ máy** để dùng PNG/JPEG/WebP riêng. Có **Ẩn hình này** và **Dùng hình gợi ý** để đổi lại.

Lựa chọn hình được lưu tại thuộc tính `illustration` của từ trong **HaruData/learning.json**. Ảnh riêng được đọc/nén cục bộ (tệp đầu vào tối đa 10 MB, cạnh dài ảnh lưu tối đa 640 px), lưu trực tiếp trong JSON chứ không giữ đường dẫn đến ảnh trên máy cũ. Vì vậy sao lưu JSON, sao lưu tự động và gói chuyển máy đều mang theo ảnh riêng. Minh họa mặc định nằm trong EXE 0.6.0 trở lên; khi chuyển máy vẫn chép cả EXE và HaruData.

Hình OpenMoji: [OpenMoji](https://openmoji.org/) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); giữ nguyên ảnh, có tên tác giả từng hình trong `data/illustrations.json` và giấy phép tại `assets/flashcards/LICENSE.txt`. Dữ liệu ghép nghĩa do Haru biên soạn. Tải lại bộ hình đã ghim phiên bản: `python scripts/fetch-illustrations.py`.

## Lộ trình, cụm từ và từ hay sai

- **Lộ trình chủ đề** chia toàn bộ từ của từng chủ đề thành các chặng tối đa **12 từ**, tách sơ cấp/trung cấp. Nhóm Đồ ăn chia thêm Nguyên liệu, Hương vị, Món ăn/bữa ăn theo nhãn nghĩa Việt. Bấm **Học và lưu** để thêm từ mới vào sổ; từ đã có giữ nguyên nghĩa và lịch ôn cho đến khi bạn kiểm tra. Có ví dụ và cụm gốc, nghe phát âm, câu hỏi chọn nghĩa cuối chặng. Đáp án đúng/sai cập nhật SRS. Vị trí xem từ, câu kiểm tra, kết quả nằm trong `learning.json` và tiếp tục được sau khi tắt app/chuyển máy. **Học theo chặng 12 từ** trong mục từ chủ đề mở đúng chủ đề tương ứng.
- **Cụm từ & dễ nhầm** có 8 cặp phân biệt: 안/못, 알다/알아보다, 배우다/가르치다, 듣다/들리다, 빌리다/빌려주다, 잊다/잃다, 입다/신다, 먹다/마시다. Định nghĩa/ví dụ chọn đúng nghĩa từ NIKL, phần giải thích Việt do Haru biên soạn. Tab **Cụm thường gặp** tìm trong các cụm của bộ từ, nghe và **Lưu cụm**. Bạn điền nghĩa cả cụm; ví dụ/nguồn đi theo từ khi lưu. Không tự lấy nghĩa của một từ làm nghĩa cả cụm.
- **Từ hay sai** gom từ đã sai/quên từ 2 lần; đúng 3 lần liên tiếp sẽ tự rời nhóm nhưng giữ thống kê. Ghi nhận từ ôn flashcard, điền từ, kiểm tra lộ trình và từ đã lưu trùng đáp án trong bài học. Thống kê bắt đầu từ phiên bản 0.5.0, không suy đoán các lượt ôn cũ. Có thể luyện từng từ hoặc tối đa 10 từ/lượt, kể cả từ chưa đến hạn; lượt luyện chủ động cũng cập nhật lịch ôn.

## Khi YouTube không lấy được phụ đề

Nguồn tự động dùng thư viện `youtube-transcript-plus` và cơ chế không chính thức của YouTube. Có thể thất bại khi video thiếu phụ đề Hàn, bị giới hạn, bị chặn theo IP hoặc YouTube thay đổi. Không tự tạo phụ đề từ âm thanh ở phiên bản này.

Chọn tab **Nhập phụ đề** và nhập tệp `.srt`, `.vtt`, `.txt` hoặc dán văn bản. Có thể thêm link YouTube để phát video song song. SRT/VTT giữ mốc thời gian. Văn bản thường dùng 5 giây mỗi câu nên chỉ là mốc tạm, không đồng bộ chính xác với video.

```text
안녕하세요. | Xin chào.
커피 한 잔 주세요. | Cho tôi một cốc cà phê.
감사합니다. | Xin cảm ơn.
```

Bài mẫu dùng giọng đọc tổng hợp, không gắn với một video. Giọng Hàn phụ thuộc giọng đã cài trên Windows: **Settings → Time & language → Speech**. Video YouTube cần Internet và cho phép nhúng; có nút mở video trong trình duyệt nếu video không phát trong ứng dụng.

## Dữ liệu và sao lưu

- **Google Drive tự động:** đăng nhập Google Drive for desktop, vào **Cài đặt → Google Drive tự động → Chọn thư mục Google Drive** một lần. Haru tự ghi từ, sổ từ, lịch ôn và dữ liệu học sau thay đổi (gom trong khoảng 2 giây), thử lại khi ổ Drive khả dụng và ghi lần cuối khi thoát. Drive for desktop phụ trách tải lên đám mây; Haru chỉ xác nhận ghi vào thư mục trên máy. Mỗi máy có thư mục riêng trong Haru để tránh ghi đè giữa các máy. **Khôi phục dữ liệu từ Drive** mở bản learning.json để xem và xác nhận khôi phục. Ngừng đồng bộ giữ lại các tệp đã ghi. Liên kết thư mục được lưu riêng trên máy. Đây là cơ chế tự đẩy dữ liệu một chiều; để dùng dữ liệu từ máy khác, chọn Khôi phục dữ liệu từ Drive.
- Với EXE portable: bài học, từ mới, ví dụ đã lưu, lịch ôn, đáp án và tùy chọn nằm trong **HaruData/learning.json**, cạnh EXE. Bộ 10.051 từ nằm ở **HaruData/vocabulary.json**. Cùng thư mục có nguồn/giấy phép và checksum.
- **Chuyển máy:** chép cả Haru.exe và HaruData, hoặc dùng **Cài đặt → Xuất gói chuyển máy (.zip)** rồi giải nén cạnh EXE trên máy mới. Gói ZIP chứa bộ từ, ví dụ và tiến độ tại lúc xuất. Sau khi học thêm cần xuất lại hoặc chép lại HaruData để mang theo trạng thái mới nhất. Có thể bật Google Drive tự động trong Cài đặt.
- **Cài đặt → Mở thư mục dữ liệu** cho biết vị trí tệp thực tế. Khi chạy mã nguồn/phát triển, dữ liệu vẫn ở `%APPDATA%/haru-korean/`.
- Khóa dịch được mã hóa bằng Windows DPAPI, lưu riêng theo máy ở `%APPDATA%/haru-korean/translator.json`. Khóa và bộ nhớ đệm trình duyệt không nằm trong gói chuyển máy. Trên máy mới cấu hình lại khóa nếu dùng Microsoft Translator; bộ từ ngoại tuyến không cần khóa.
- **Cài đặt → Xuất bản sao lưu** tạo JSON để chuyển máy. **Khôi phục dữ liệu** kiểm tra định dạng và yêu cầu xác nhận trước khi thay thế dữ liệu hiện tại.
- **Bản sao tự động:** `HaruData/backups/learning-<mốc thời gian>-<uuid>.json`, giữ tối đa 12 bản. Lưu trạng thái trước thay đổi đầu phiên, tối đa mỗi 5 phút khi tiếp tục thay đổi, và trước khi xóa từ/bài học/lịch sử. **Cài đặt → Bản sao tự động** xem ngày, số từ/bài và khôi phục; có nút tạo bản sao ngay. Trước mọi lần khôi phục (kể cả nhập JSON), app tạo điểm quay lại. Tệp hỏng bị đánh dấu, không cho khôi phục. Các bản này chỉ có dữ liệu học, không có khóa dịch. Gói chuyển máy và thư mục portable mang theo lịch sử sao lưu.
- Haru dùng thư mục Drive for desktop đã đăng nhập để tự ghi dữ liệu khi bật tùy chọn Google Drive. Video/phụ đề gửi đến YouTube; câu ví dụ đang xem hoặc từ bấm dịch được gửi đến nhà cung cấp dịch khi chưa có nghĩa đã lưu. Dịch vụ Microsoft cần khóa, kết nối mạng và hạn mức Azure; có thể phát sinh phí theo tài khoản của bạn.

## Phát triển

Node.js 22.12+ và npm. Electron + React + Vite; phần nghiệp vụ dùng các module JavaScript độc lập. Ứng dụng chạy trong cửa sổ Windows riêng. Nội dung giao diện được phục vụ bằng HTTP loopback để trình phát YouTube có origin/referrer, không mở cổng ra mạng LAN.

```powershell
npm install
npm run dev       # Chạy phát triển, tự cập nhật giao diện
npm start         # Build và mở ứng dụng
npm test          # Kiểm tra nghiệp vụ
npm run test:ui   # Luồng Electron, dữ liệu tạm độc lập
npm run dist      # Đóng gói EXE portable x64 vào release/
```

Kiểm tra nguồn YouTube thực, cần Internet:

```powershell
node tests/youtube-live.mjs
node tests/tools-live.mjs
node tests/naver-live.mjs
node tests/learning-and-topics.mjs
```

Kiểm tra bộ từ/chuyển máy và các tính năng học mới (không cần mạng):

```powershell
node tests/catalog-portable.mjs
node tests/paths-usage-backups.mjs
node tests/review-and-clips.mjs
node tests/lesson-fixes.mjs
node tests/review-images.mjs
node tests/example-interactions.mjs
node tests/reference-save.mjs
```

Kiểm tra che đáp án và bấm từ trong câu (không cần mạng): `node tests/answer-visibility.mjs`.

Các kiểm tra giao diện bao phủ: đáp án sai/đúng, lưu từ, lịch ôn, nhập phụ đề, chặn URL sai, mã hóa khóa, dịch nhiều lô bằng API giả lập, sao lưu/khôi phục, lưu qua lần mở lại và xóa dữ liệu. Kiểm tra mạng thực bao phủ tua tiến/lùi và cuộn phụ đề, dừng cuối câu, tự chuyển câu đúng, tra từ, xuất ba định dạng và chọn video từ cửa sổ tìm YouTube. PDF 35 từ đã được kiểm tra qua ba trang và trích xuất đúng chữ Hàn, tiếng Việt. Chưa kiểm tra dịch Microsoft trực tiếp khi không có khóa thực. `npm audit` hiện có cảnh báo moderate từ các dependency gián tiếp, gồm bộ đóng gói và ExcelJS; không có cảnh báo high/critical ở lần kiểm tra.

Kiểm tra `catalog-portable.mjs` mô phỏng hai máy bằng hai hồ sơ Windows khác nhau, xuất/chép gói rồi chặn mạng; xác nhận bộ từ, ví dụ, ghi chú, mức nhớ và ngày ôn còn nguyên.

Tạo lại dữ liệu từ bản ZIP chính thức đặt ở `.source-cache/krdict-202610.zip`: chạy `python scripts/extract-krdict.py`, rồi `python scripts/build-catalog.py`. Nguồn thô và tệp trung gian không được đóng gói. Tạo gói portable đầy đủ sau `npm run dist`: `python scripts/package-portable.py --learning <đường-dẫn-learning.json>`; script không ghi đè learning.json đã có trong thư mục gói.

Tài liệu dịch vụ: [Nguồn NIKL](https://krdict.korean.go.kr/vie/mainAction), [Giấy phép dữ liệu](https://krdict.korean.go.kr/kor/kboardPolicy/copyRightTermsInfo), [Microsoft Translator](https://learn.microsoft.com/azure/ai-services/translator/text-translation/reference/v3/translate), [YouTube captions API](https://developers.google.com/youtube/v3/docs/captions/download), [youtube-transcript-plus](https://github.com/ericmmartin/youtube-transcript-plus).
"# kor" 
