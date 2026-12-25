<!DOCTYPE html>
<html lang="km">
<body style="margin:0;padding:32px 16px;background:#f8fafc;font-family:Poppins,'Noto Sans Khmer','Khmer OS',Arial,sans-serif;color:#1b1340;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;">
    <tr>
        <td style="padding:20px 32px;background:#1b1340;border-radius:16px 16px 0 0;font-size:22px;font-weight:bold;color:#ffc629;">{{ $site }}</td>
    </tr>
    <tr>
        <td style="padding:32px;font-size:16px;line-height:1.8;">
            <p style="margin:0 0 16px;">សួស្តី {{ $name }}!</p>
            <p style="margin:0 0 24px;">យើងបានទទួលសំណើប្តូរពាក្យសម្ងាត់សម្រាប់គណនីរបស់អ្នក។ សូមចុចប៊ូតុងខាងក្រោម ដើម្បីដាក់ពាក្យសម្ងាត់ថ្មី។</p>
            <p style="margin:0 0 24px;">
                <a href="{{ $url }}" style="display:inline-block;padding:12px 28px;background:#ffc629;color:#1b1340;font-weight:bold;text-decoration:none;border-radius:12px;">ប្តូរពាក្យសម្ងាត់</a>
            </p>
            <p style="margin:0 0 16px;">តំណនេះប្រើបានតែ {{ $minutes }} នាទីប៉ុណ្ណោះ។ បើអ្នកមិនបានស្នើទេ សូមកុំខ្វល់ពីអ៊ីមែលនេះ។</p>
            <p style="margin:0;font-size:13px;color:#64748b;word-break:break-all;">បើប៊ូតុងមិនដំណើរការ សូមចម្លងតំណនេះ៖<br>{{ $url }}</p>
        </td>
    </tr>
</table>
</body>
</html>
