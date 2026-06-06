<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $title }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 10px; color: #1a1a1a; line-height: 1.4; }
        .page { padding: 25px 35px; }

        /* ─── Header ─── */
        .header-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        .header-table td { vertical-align: middle; }
        .header-left { width: 80px; text-align: left; }
        .header-left img { width: 70px; height: auto; }
        .header-center { text-align: center; padding: 0 10px; }
        .header-right { width: 80px; text-align: right; }
        .header-right img { width: 70px; height: auto; }
        .header-title { font-size: 14px; font-weight: bold; color: #000; }
        .header-uni { font-size: 11px; font-weight: bold; color: #000; }
        .header-sub { font-size: 8px; color: #333; line-height: 1.3; }

        /* ─── Sub-header row ─── */
        .sub-header { width: 100%; border-collapse: collapse; margin-bottom: 12px; border: 1px solid #000; }
        .sub-header td { padding: 6px 10px; font-size: 9px; vertical-align: middle; border: 1px solid #000; }
        .diterima-box { width: 25%; }
        .diterima-label { font-weight: bold; font-size: 9px; }
        .borang-title { text-align: center; font-weight: bold; font-size: 12px; }
        .saf-code { width: 25%; text-align: center; }
        .saf-code-top { font-weight: bold; font-size: 10px; }
        .saf-code-bottom { font-weight: bold; font-size: 9px; }

        /* ─── Faculty row ─── */
        .fakulti-row { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
        .fakulti-row td { padding: 6px; text-align: center; font-weight: bold; font-size: 11px; border: 1px solid #000; }

        /* ─── Section tables ─── */
        table.data { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        table.data th {
            background: #f5f5f5;
            font-size: 9px;
            font-weight: bold;
            text-transform: uppercase;
            padding: 6px 8px;
            text-align: left;
            border: 1px solid #000;
        }
        table.data td {
            padding: 5px 8px;
            font-size: 9px;
            border: 1px solid #000;
            vertical-align: middle;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }

        /* ─── Badges ─── */
        .badge { display: inline-block; padding: 1px 6px; border-radius: 3px; font-size: 8px; font-weight: bold; }
        .badge-active { background: #dcfce7; color: #166534; }
        .badge-reserve { background: #fef3c7; color: #92400e; }
        .badge-withdrawn { background: #fee2e2; color: #991b1b; text-decoration: line-through; }

        /* ─── Empty state ─── */
        .empty { text-align: center; padding: 15px; color: #999; font-style: italic; font-size: 9px; border: 1px solid #000; border-top: none; }

        /* ─── Notice ─── */
        .notice { text-align: center; font-weight: bold; font-size: 9px; margin: 15px 0 12px; text-transform: uppercase; }

        /* ─── Signature section ─── */
        .signature-table { width: 100%; border-collapse: collapse; }
        .signature-table td { border: 1px solid #000; padding: 6px 10px; font-size: 9px; vertical-align: top; }
        .signature-label { font-weight: bold; width: 80px; background: #f5f5f5; }
        .signature-value { min-height: 20px; }
        .cop-box { width: 180px; text-align: center; font-weight: bold; background: #f5f5f5; }
        .cop-area { height: 80px; width: 180px; border: 1px solid #000; }

        /* ─── Footer ─── */
        .generated { text-align: center; font-size: 7px; color: #aaa; margin-top: 15px; }
    </style>
</head>
<body>
    <div class="page">
        {{-- ═══ HEADER ═══ --}}
        <table class="header-table">
            <tr>
                <td class="header-left">
                    @if($facultyLogoBase64)
                        <img src="{{ $facultyLogoBase64 }}" alt="Faculty Logo" />
                    @endif
                </td>
                <td class="header-center">
                    <div class="header-title">INTER-FACULTY SPORTS</div>
                    <div class="header-uni">UNIVERSITI TEKNIKAL MALAYSIA MELAKA</div>
                    <div class="header-sub">
                        SAF UTeM SECRETARIAT<br>
                        c/o SPORTS CENTER<br>
                        STUDENT AFFAIRS &amp; ALUMNI OFFICE<br>
                        UNIVERSITI TEKNIKAL MALAYSIA MELAKA<br>
                        HANG TUAH JAYA<br>
                        76100 DURIAN TUNGGAL
                    </div>
                </td>
                <td class="header-right">
                    @if($editionLogoBase64)
                        <img src="{{ $editionLogoBase64 }}" alt="SAF Logo" />
                    @endif
                </td>
            </tr>
        </table>

        {{-- ═══ SUB-HEADER ═══ --}}
        <table class="sub-header">
            <tr>
                <td class="diterima-box">
                    <div class="diterima-label">RECEIVED ON</div>
                    <div style="height: 30px;"></div>
                </td>
                <td class="borang-title">TEAM REGISTRATION FORM</td>
                <td class="saf-code">
                    <div class="saf-code-top">SAF {{ str_pad($edition->year % 100, 2, '0', STR_PAD_LEFT) }}/{{ str_pad($sport->id, 2, '0', STR_PAD_LEFT) }}</div>
                    <div class="saf-code-bottom">{{ str_pad($sport->id, 2, '0', STR_PAD_LEFT) }} – {{ strtoupper($sport->name) }}<br>{{ $categoryLabel }}</div>
                </td>
            </tr>
        </table>

        {{-- ═══ FACULTY ═══ --}}
        <table class="fakulti-row">
            <tr>
                <td>FACULTY : {{ strtoupper($faculty->short_name) }}</td>
            </tr>
        </table>

        {{-- ═══ ATHLETES TABLE ═══ --}}
        <table class="data">
            <thead>
                <tr>
                    <th style="width: 30px;" class="text-center">NO.</th>
                    <th>ATHLETE NAME</th>
                    <th style="width: 100px;">MATRIC NO.</th>
                    <th style="width: 120px;">IC NUMBER</th>
                    @if($sport->category === 'mixed')
                        <th style="width: 50px;" class="text-center">GENDER</th>
                    @endif
                    <th style="width: 55px;" class="text-center">STATUS</th>
                </tr>
            </thead>
            <tbody>
                @forelse($athletes->where('status', '!=', 'withdrawn') as $idx => $athlete)
                    <tr>
                        <td class="text-center">{{ $loop->iteration }}</td>
                        <td>{{ strtoupper($athlete->name) }}</td>
                        <td>{{ $athlete->matric_no ?? '-' }}</td>
                        <td>{{ $athlete->ic_number ?? '-' }}</td>
                        @if($sport->category === 'mixed')
                            <td class="text-center">{{ $athlete->gender === 'male' ? 'L' : 'P' }}</td>
                        @endif
                        <td class="text-center">
                            <span class="badge badge-{{ $athlete->status }}">
                                {{ $athlete->status === 'active' ? 'Active' : 'Reserve' }}
                            </span>
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="{{ $sport->category === 'mixed' ? 6 : 5 }}" class="text-center" style="padding: 12px; color: #999; font-style: italic;">
                            No athlete records.
                        </td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        @if($athletes->where('status', 'withdrawn')->count() > 0)
            <div style="font-size: 8px; color: #666; margin-top: -10px; margin-bottom: 10px;">
                <strong>Withdrawn:</strong>
                @foreach($athletes->where('status', 'withdrawn') as $w)
                    {{ $w->name }}{{ !$loop->last ? ', ' : '' }}
                @endforeach
            </div>
        @endif

        {{-- ═══ OFFICIALS TABLE ═══ --}}
        <table class="data">
            <thead>
                <tr>
                    <th style="width: 30px;" class="text-center">NO.</th>
                    <th>MANAGER NAME</th>
                    <th style="width: 100px;">MATRIC NO.</th>
                    <th style="width: 120px;">IC NUMBER</th>
                    <th style="width: 100px;">PHONE NO.</th>
                </tr>
            </thead>
            <tbody>
                @forelse($officials as $idx => $official)
                    <tr>
                        <td class="text-center">{{ $loop->iteration }}</td>
                        <td>{{ strtoupper($official->name) }}</td>
                        <td>{{ $official->matric_no ?? '-' }}</td>
                        <td>{{ $official->ic_number ?? '-' }}</td>
                        <td>{{ $official->phone ?? '-' }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" class="text-center" style="padding: 12px; color: #999; font-style: italic;">
                            No manager records.
                        </td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        {{-- ═══ NOTICE ═══ --}}
        <div class="notice">
            CONFIRMATION FORM MUST BE SUBMITTED TO<br>
            SAF UTeM SECRETARIAT
        </div>

        {{-- ═══ SIGNATURE ═══ --}}
        <table class="signature-table">
            <tr>
                <td colspan="2" style="font-weight: bold; background: #f5f5f5;">
                    NAME AND SIGNATURE OF FACULTY DEAN / DEPUTY DEAN
                </td>
                <td class="cop-box" rowspan="4">
                    FACULTY STAMP
                    <div class="cop-area"></div>
                </td>
            </tr>
            <tr>
                <td class="signature-label">NAME</td>
                <td class="signature-value"></td>
            </tr>
            <tr>
                <td class="signature-label">POSITION</td>
                <td class="signature-value"></td>
            </tr>
            <tr>
                <td class="signature-label">DATE</td>
                <td class="signature-value"></td>
            </tr>
        </table>

        <div class="generated">
            Generated by SAF System on {{ now()->timezone('Asia/Kuala_Lumpur')->format('d/m/Y H:i') }}
        </div>
    </div>
</body>
</html>
