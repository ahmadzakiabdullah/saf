<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $title }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 10px; color: #1a1a1a; line-height: 1.4; }
        .page { padding: 25px 35px; }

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

        .section-title {
            font-size: 11px; font-weight: bold; text-transform: uppercase;
            padding: 6px 0; margin: 15px 0 8px; border-bottom: 2px solid #000;
        }

        table.data { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        table.data th {
            background: #e5e5e5; font-size: 9px; font-weight: bold;
            text-transform: uppercase; padding: 5px 6px; text-align: left; border: 1px solid #000;
        }
        table.data td {
            padding: 4px 6px; font-size: 9px; border: 1px solid #000; vertical-align: middle;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .font-bold { font-weight: bold; }

        .medal-gold { background: #fef9c3; }
        .medal-silver { background: #f3f4f6; }
        .medal-bronze { background: #fff7ed; }

        .podium-row-1 { background: #fef9c3; font-weight: bold; }
        .podium-row-2 { background: #f3f4f6; }
        .podium-row-3 { background: #fff7ed; }

        .sport-section { margin-bottom: 12px; }
        .sport-name { font-size: 10px; font-weight: bold; margin-bottom: 4px; padding: 4px 8px; background: #f0f0f0; }

        .footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #ccc; font-size: 8px; color: #666; text-align: center; }
        .page-break { page-break-after: always; }
    </style>
</head>
<body>
<div class="page">
    {{-- ─── Header ─── --}}
    <table class="header-table">
        <tr>
            <td class="header-left">
                @if($logo)
                    <img src="{{ $logo }}" alt="Logo">
                @endif
            </td>
            <td class="header-center">
                <div class="header-uni">UNIVERSITI TEKNIKAL MALAYSIA MELAKA</div>
                <div class="header-title">SUKAN ANTARA FAKULTI {{ strtoupper($edition->name) }}</div>
                <div class="header-sub">PUNGUTAN PINGAT / MEDAL TALLY</div>
            </td>
            <td class="header-right">
                @if($editionLogo)
                    <img src="{{ $editionLogo }}" alt="Edition Logo">
                @endif
            </td>
        </tr>
    </table>

    <hr style="border: 1px solid #000; margin-bottom: 15px;">

    {{-- ─── Overall Medal Tally ─── --}}
    <div class="section-title">Pungutan Pingat Keseluruhan / Overall Medal Tally</div>

    <table class="data">
        <thead>
            <tr>
                <th class="text-center" style="width: 30px;">#</th>
                <th>Fakulti / Faculty</th>
                <th class="text-center" style="width: 55px;">Emas / Gold</th>
                <th class="text-center" style="width: 55px;">Perak / Silver</th>
                <th class="text-center" style="width: 55px;">Gangsa / Bronze</th>
                <th class="text-center" style="width: 55px;">Jumlah / Total</th>
                <th class="text-center" style="width: 50px;">Mata / Points</th>
            </tr>
        </thead>
        <tbody>
            @foreach($tallies as $idx => $tally)
                <tr class="{{ $idx === 0 ? 'podium-row-1' : ($idx === 1 ? 'podium-row-2' : ($idx === 2 ? 'podium-row-3' : '')) }}">
                    <td class="text-center font-bold">{{ $idx + 1 }}</td>
                    <td class="font-bold">{{ $tally->faculty->name }} ({{ $tally->faculty->short_name }})</td>
                    <td class="text-center font-bold">{{ $tally->gold }}</td>
                    <td class="text-center font-bold">{{ $tally->silver }}</td>
                    <td class="text-center font-bold">{{ $tally->bronze }}</td>
                    <td class="text-center font-bold">{{ $tally->total_medals }}</td>
                    <td class="text-center font-bold">{{ $tally->total_points }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div style="font-size: 8px; color: #666; margin-bottom: 10px;">
        Sistem Mata: Emas = {{ $pointSystem['gold'] }}, Perak = {{ $pointSystem['silver'] }}, Gangsa = {{ $pointSystem['bronze'] }}
    </div>

    {{-- ─── Sport Breakdown ─── --}}
    @if(count($sportMedals) > 0)
        <div class="section-title">Pecahan Pingat Mengikut Sukan / Medal Breakdown by Sport</div>

        @foreach($sportMedals as $sport)
            <div class="sport-section">
                <div class="sport-name">{{ $sport['sport_name'] }} ({{ ucfirst($sport['sport_category']) }})</div>
                <table class="data">
                    <thead>
                        <tr>
                            <th>Pingat / Medal</th>
                            <th>Fakulti / Faculty</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($sport['medals'] as $medal)
                            <tr class="{{ $medal['medal'] === 'gold' ? 'medal-gold' : ($medal['medal'] === 'silver' ? 'medal-silver' : 'medal-bronze') }}">
                                <td class="font-bold" style="width: 120px;">
                                    @if($medal['medal'] === 'gold') Emas / Gold
                                    @elseif($medal['medal'] === 'silver') Perak / Silver
                                    @else Gangsa / Bronze
                                    @endif
                                </td>
                                <td>{{ $medal['faculty_name'] }} ({{ $medal['faculty_short_name'] }})</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endforeach
    @endif

    {{-- ─── Footer ─── --}}
    <div class="footer">
        Dijana pada {{ now()->format('d/m/Y H:i') }} · Sukan Antara Fakulti {{ $edition->name }} · UTeM
    </div>
</div>
</body>
</html>
