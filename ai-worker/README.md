# ai-worker

Worker Python theo [ADR-0005](../docs/decisions/adr/0005-ai-worker-keo-viec.md): kéo tác vụ từ Spring qua `/internal/v1`, không có thông tin đăng nhập DB (INV-40). Ở Lát 2 chỉ trích xuất văn bản từ tệp, không giữ khóa AI, không gọi nhà cung cấp AI (OP-07).

Hiện mới có khung (#328, PR 1). Client `/internal/v1` và vòng claim làm sau khi hợp đồng #327 merge.

## Lệnh
Cần Python 3.14 và [uv](https://docs.astral.sh/uv/) 0.13.9 trở lên. Chạy từ `ai-worker/`:

```bash
uv sync --locked                     # cài đúng bản trong uv.lock
uv run ruff check .                  # lint
uv run ruff format --check .         # định dạng; bỏ --check để sửa
uv run mypy                          # kiểm kiểu, strict
uv run pytest                        # test
```

- **Thêm hoặc nâng phụ thuộc:** `uv add <gói>` hoặc `uv lock --upgrade-package <gói>`. `exclude-newer = "14 days"` trong `pyproject.toml` chỉ cho chọn bản đã phát hành ít nhất hai tuần.
- **Không thêm driver DB, SDK nhà cung cấp AI hay thư viện embedding.** `tests/test_dependencies.py` chặn các gói này. Muốn thêm thì cần một quyết định trước (INV-40, OP-07, OP-11).
- **Mọi gói trong `uv.lock` phải nằm trong `ALLOWED`** của `tests/test_dependencies.py`, kể cả gói kéo theo. Thêm gói mới thì thêm vào `ALLOWED` trong cùng PR và ghi lý do, để người rà thấy những gì được đưa vào.
- **Windows, khi gặp lỗi `invalid peer certificate: UnknownIssuer`:** thêm `--system-certs` vào `uv lock` hoặc `uv sync`, hoặc đặt biến `UV_SYSTEM_CERTS=1`.
