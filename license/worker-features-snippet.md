# Worker: hỗ trợ `features`

Worker (Cloudflare, không nằm trong repo) hiện dựng payload `{msts:[mst], exp?}`. Cần thêm `features` sau `exp`.
Body Apps Script gửi: `{ "mst": "...", "exp": "yyyy-MM-dd", "features": ["report"] }` (`features` bị bỏ khi không chọn).

```js
const ALLOWED_FEATURES = ['report'];

// body = await request.json()
const features = Array.isArray(body.features)
  ? ALLOWED_FEATURES.filter(f => body.features.includes(f)) // chỉ giữ giá trị trong whitelist, bỏ giá trị lạ
  : [];

const payload = { msts: [mst] };          // thứ tự khóa: msts, exp, features
if (exp) payload.exp = exp;
if (features.length) payload.features = features;

const data = new TextEncoder().encode(JSON.stringify(payload));
// ... ký ECDSA P-256 SHA-256 như hiện tại
```

Lưu ý:
- Giữ đúng thứ tự khóa `msts`, `exp`, `features` (khớp `licgen/index.html`).
- Không thêm `features` khi rỗng (license cũ không có khóa này).
- Chưa cập nhật Worker thì `features` bị bỏ qua và license cấp ra không có Báo cáo tổng hợp.
