<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $title }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 9px; color: #1a1a1a; line-height: 1.2; }
        .page { padding: 15px 25px; }

        /* ─── Header ─── */
        .header-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        .header-table td { vertical-align: middle; }
        .header-left { width: 60px; text-align: left; }
        .header-left img { width: 55px; height: auto; }
        .header-center { text-align: center; padding: 0 5px; }
        .header-right { width: 60px; text-align: right; }
        .header-right img { width: 55px; height: auto; }
        .header-title { font-size: 12px; font-weight: bold; color: #000; }
        .header-uni { font-size: 9px; font-weight: bold; color: #000; }
        .header-sub { font-size: 7px; color: #333; line-height: 1.2; }

        /* ─── Sub-header row ─── */
        .sub-header { width: 100%; border-collapse: collapse; margin-bottom: 6px; border: 1px solid #000; }
        .sub-header td { padding: 4px 8px; font-size: 8px; vertical-align: middle; border: 1px solid #000; }
        .diterima-box { width: 25%; }
        .diterima-label { font-weight: bold; font-size: 8px; }
        .borang-title { text-align: center; font-weight: bold; font-size: 9px; line-height: 1.3; }
        .saf-code { width: 20%; text-align: center; font-weight: bold; font-size: 9px; }

        /* ─── Faculty row ─── */
        .fakulti-row { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        .fakulti-row td { padding: 3px 6px; text-align: center; font-weight: bold; font-size: 9px; border: 1px solid #000; }

        /* ─── Data table ─── */
        table.data { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        table.data th {
            background: #f5f5f5;
            font-size: 7.5px;
            font-weight: bold;
            text-transform: uppercase;
            padding: 3px 5px;
            text-align: left;
            border: 1px solid #000;
        }
        table.data td {
            padding: 2px 5px;
            font-size: 8px;
            border: 1px solid #000;
            vertical-align: middle;
        }
        .text-center { text-align: center; }

        /* ─── Phase divider ─── */
        .phase-row td {
            background: #f0f0f0;
            font-weight: bold;
            font-size: 8px;
            text-align: center;
            padding: 3px;
        }

        /* ─── Checkmark ─── */
        .check { color: #2563eb; font-size: 10px; font-weight: bold; }

        /* ─── Notice ─── */
        .notice { text-align: center; font-weight: bold; font-size: 8px; margin: 8px 0 6px; text-transform: uppercase; }

        /* ─── Signature section ─── */
        .signature-table { width: 100%; border-collapse: collapse; }
        .signature-table td { border: 1px solid #000; padding: 3px 8px; font-size: 8px; vertical-align: top; }
        .signature-label { font-weight: bold; width: 60px; background: #f5f5f5; }
        .signature-value { min-height: 14px; }
        .cop-box { width: 140px; text-align: center; font-weight: bold; background: #f5f5f5; }
        .cop-area { height: 50px; width: 140px; border: 1px solid #000; }

        /* ─── Footer ─── */
        .generated { text-align: center; font-size: 6px; color: #aaa; margin-top: 6px; }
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
                    <div style="height: 18px;"></div>
                </td>
                <td class="borang-title">SPORTS PARTICIPATION<br>CONFIRMATION FORM</td>
                <td class="saf-code">SAF {{ str_pad($edition->year % 100, 2, '0', STR_PAD_LEFT) }}/{{ str_pad($totalSports, 2, '0', STR_PAD_LEFT) }}</td>
            </tr>
        </table>

        {{-- ═══ FACULTY ═══ --}}
        <table class="fakulti-row">
            <tr>
                <td>FACULTY : {{ strtoupper($faculty->short_name) }}</td>
            </tr>
        </table>

        {{-- ═══ SPORTS TABLE ═══ --}}
        <table class="data">
            <thead>
                <tr>
                    <th style="width: 35px;" class="text-center">NO.</th>
                    <th>SPORT</th>
                    <th style="width: 100px;" class="text-center">PARTICIPATING</th>
                    <th style="width: 100px;" class="text-center">NOT PARTICIPATING</th>
                </tr>
            </thead>
            <tbody>
                @php $currentPhase = null; $bil = 0; @endphp
                @foreach($sports as $sport)
                    @if($sport->phase !== $currentPhase)
                        @php $currentPhase = $sport->phase; @endphp
                        <tr class="phase-row">
                            <td colspan="4">SPORTS PHASE {{ $currentPhase }}</td>
                        </tr>
                    @endif
                    @php
                        $bil++;
                        $isParticipating = isset($participationMap[$sport->id]);
                    @endphp
                    <tr>
                        <td class="text-center">{{ $bil }}</td>
                        <td>{{ $sport->name }} ({{ $categoryLabels[$sport->category] }})</td>
                        <td class="text-center">
                            @if($isParticipating)
                                <span class="check">✔</span>
                            @endif
                        </td>
                        <td class="text-center">
                            @if(!$isParticipating)
                                <span class="check">✔</span>
                            @endif
                        </td>
                    </tr>
                @endforeach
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
