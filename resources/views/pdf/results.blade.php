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

        /* ─── Sport Info ─── */
        .sport-info { width: 100%; border-collapse: collapse; margin-bottom: 15px; border: 1px solid #000; }
        .sport-info td { padding: 8px 12px; font-size: 10px; border: 1px solid #000; }
        .sport-title { text-align: center; font-weight: bold; font-size: 13px; text-transform: uppercase; }
        .sport-meta { text-align: center; font-size: 9px; color: #333; }

        /* ─── Section titles ─── */
        .section-title {
            font-size: 11px; font-weight: bold; text-transform: uppercase;
            padding: 6px 0; margin: 15px 0 8px; border-bottom: 2px solid #000;
        }

        /* ─── Tables ─── */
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

        /* ─── Medal rows ─── */
        .medal-gold { background: #fef9c3; }
        .medal-silver { background: #f3f4f6; }
        .medal-bronze { background: #fff7ed; }
        .medal-icon { font-size: 11px; }

        /* ─── Match status ─── */
        .status-completed { color: #166534; font-weight: bold; }
        .status-scheduled { color: #1e40af; }
        .status-live { color: #166534; font-weight: bold; }
        .status-postponed { color: #92400e; }
        .status-cancelled { color: #991b1b; text-decoration: line-through; }

        /* ─── Scores ─── */
        .score { font-size: 12px; font-weight: bold; }
        .winner { color: #166534; }

        /* ─── Footer ─── */
        .generated { text-align: center; font-size: 7px; color: #aaa; margin-top: 20px; }

        /* ─── League Complete banner ─── */
        .league-complete {
            text-align: center; padding: 6px; margin-bottom: 12px;
            background: #fef9c3; border: 1px solid #ca8a04; font-weight: bold; font-size: 10px;
        }
    </style>
</head>
<body>
    <div class="page">
        {{-- ═══ HEADER ═══ --}}
        <table class="header-table">
            <tr>
                <td class="header-left">
                    @if($sportLogoBase64)
                        <img src="{{ $sportLogoBase64 }}" alt="Logo" />
                    @endif
                </td>
                <td class="header-center">
                    <div class="header-title">INTER-FACULTY SPORTS</div>
                    <div class="header-uni">UNIVERSITI TEKNIKAL MALAYSIA MELAKA</div>
                    <div class="header-sub">
                        SAF UTeM SECRETARIAT<br>
                        c/o SPORTS CENTER<br>
                        STUDENT AFFAIRS &amp; ALUMNI OFFICE
                    </div>
                </td>
                <td class="header-right">
                    @if($editionLogoBase64)
                        <img src="{{ $editionLogoBase64 }}" alt="SAF Logo" />
                    @endif
                </td>
            </tr>
        </table>

        {{-- ═══ SPORT INFO ═══ --}}
        <table class="sport-info">
            <tr>
                <td class="sport-title" colspan="2">
                    {{ $sport->name }} ({{ $categoryLabel }})
                </td>
            </tr>
            <tr>
                <td class="sport-meta">Edition: {{ $edition->name }} ({{ $edition->year }})</td>
                <td class="sport-meta">Format: {{ $formatLabel }} &bull; Teams: {{ $teamCount }}</td>
            </tr>
        </table>

        {{-- ═══ LEAGUE COMPLETE BANNER ═══ --}}
        @if($leagueCompleted)
            <div class="league-complete">
                LEAGUE COMPLETED &mdash; FINAL STANDINGS
            </div>
        @endif

        {{-- ═══ STANDINGS ═══ --}}
        @foreach($standingGroups as $group => $rows)
            <div class="section-title">
                @if($group === '-')
                    @if($leagueCompleted) Final Standings @else League Standings @endif
                @else
                    Group {{ $group }}
                @endif
            </div>

            <table class="data">
                <thead>
                    <tr>
                        <th style="width: 25px;" class="text-center">#</th>
                        <th>Team</th>
                        <th style="width: 25px;" class="text-center">P</th>
                        <th style="width: 25px;" class="text-center">W</th>
                        <th style="width: 25px;" class="text-center">D</th>
                        <th style="width: 25px;" class="text-center">L</th>
                        <th style="width: 25px;" class="text-center">GF</th>
                        <th style="width: 25px;" class="text-center">GA</th>
                        <th style="width: 30px;" class="text-center">GD</th>
                        <th style="width: 30px;" class="text-center">Pts</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($rows as $idx => $row)
                        @php
                            $medalClass = match($row['medal'] ?? null) {
                                'gold' => 'medal-gold',
                                'silver' => 'medal-silver',
                                'bronze' => 'medal-bronze',
                                default => '',
                            };
                            $medalIcon = match($row['medal'] ?? null) {
                                'gold' => '🥇',
                                'silver' => '🥈',
                                'bronze' => '🥉',
                                default => null,
                            };
                        @endphp
                        <tr class="{{ $medalClass }}">
                            <td class="text-center font-bold">
                                @if($medalIcon)
                                    <span class="medal-icon">{{ $medalIcon }}</span>
                                @else
                                    {{ $idx + 1 }}
                                @endif
                            </td>
                            <td class="font-bold">{{ $row['faculty_short_name'] }}</td>
                            <td class="text-center">{{ $row['played'] }}</td>
                            <td class="text-center">{{ $row['won'] }}</td>
                            <td class="text-center">{{ $row['drawn'] }}</td>
                            <td class="text-center">{{ $row['lost'] }}</td>
                            <td class="text-center">{{ $row['goals_for'] }}</td>
                            <td class="text-center">{{ $row['goals_against'] }}</td>
                            <td class="text-center">{{ $row['goal_difference'] > 0 ? '+' . $row['goal_difference'] : $row['goal_difference'] }}</td>
                            <td class="text-center font-bold">{{ $row['points'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @endforeach

        {{-- ═══ MATCH RESULTS ═══ --}}
        <div class="section-title">Match Results</div>

        @php
            $groupedMatches = [];
            foreach ($matches as $match) {
                $roundKey = $match->group_name
                    ? "{$match->round_label} — Group {$match->group_name}"
                    : $match->round_label;
                $groupedMatches[$roundKey][] = $match;
            }
        @endphp

        @foreach($groupedMatches as $roundLabel => $roundMatches)
            <table class="data">
                <thead>
                    <tr>
                        <th colspan="6" style="background: #d4d4d4; font-size: 10px;">{{ $roundLabel }}</th>
                    </tr>
                    <tr>
                        <th style="width: 60px;">Date</th>
                        <th style="width: 40px;">Time</th>
                        <th class="text-right">Home</th>
                        <th style="width: 50px;" class="text-center">Score</th>
                        <th>Away</th>
                        <th style="width: 50px;" class="text-center">Status</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($roundMatches as $match)
                        @php
                            $result = $match->result;
                            $homeWin = $result && $result->winner_faculty_id === $match->faculty_a_id;
                            $awayWin = $result && $result->winner_faculty_id === $match->faculty_b_id;
                        @endphp
                        <tr>
                            <td>{{ $match->match_date?->format('d M') ?? '-' }}</td>
                            <td>{{ $match->match_time ? \Illuminate\Support\Str::substr($match->match_time, 0, 5) : '-' }}</td>
                            <td class="text-right {{ $homeWin ? 'winner font-bold' : '' }}">
                                {{ $match->facultyA?->short_name ?? 'TBD' }}
                            </td>
                            <td class="text-center">
                                @if($result)
                                    <span class="score">{{ $result->faculty_a_score }} - {{ $result->faculty_b_score }}</span>
                                @else
                                    <span style="color: #999;">vs</span>
                                @endif
                            </td>
                            <td class="{{ $awayWin ? 'winner font-bold' : '' }}">
                                {{ $match->facultyB?->short_name ?? 'TBD' }}
                            </td>
                            <td class="text-center status-{{ $match->status }}">
                                {{ ucfirst($match->status) }}
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @endforeach

        {{-- ═══ KNOCKOUT BRACKET DIAGRAM ═══ --}}
        @if(!empty($bracketData))
            <div class="section-title">Knockout Bracket</div>

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
                <tr>
                    <td style="width: 42%; vertical-align: middle; padding: 4px;">
                        {{-- Semi Final X --}}
                        <table class="data" style="margin-bottom: 0;">
                            <tr style="background: #f3e8ff;">
                                <td colspan="3" style="text-align: center; font-weight: bold; font-size: 8px; text-transform: uppercase; padding: 3px; border: 1px solid #000;">Semi Final X</td>
                            </tr>
                            @php $sx = $bracketData['semi_x']; @endphp
                            @if($sx)
                                <tr class="{{ $sx->result?->winner_faculty_id === $sx->faculty_a_id ? 'medal-gold' : '' }}">
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 9px; font-weight: bold;">{{ $sx->facultyA?->short_name ?? 'TBD' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 11px; font-weight: bold; text-align: center; width: 30px;">{{ $sx->result?->faculty_a_score ?? '-' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 8px; text-align: center; width: 20px;">
                                        @if($sx->result?->winner_faculty_id === $sx->faculty_a_id) ✓ @endif
                                    </td>
                                </tr>
                                <tr class="{{ $sx->result?->winner_faculty_id === $sx->faculty_b_id ? 'medal-gold' : '' }}">
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 9px; font-weight: bold;">{{ $sx->facultyB?->short_name ?? 'TBD' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 11px; font-weight: bold; text-align: center;">{{ $sx->result?->faculty_b_score ?? '-' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 8px; text-align: center;">
                                        @if($sx->result?->winner_faculty_id === $sx->faculty_b_id) ✓ @endif
                                    </td>
                                </tr>
                            @else
                                <tr><td colspan="3" style="border: 1px solid #000; padding: 6px; text-align: center; color: #999; font-size: 8px;">TBD</td></tr>
                            @endif
                        </table>

                        <div style="height: 12px;"></div>

                        {{-- Semi Final Y --}}
                        <table class="data" style="margin-bottom: 0;">
                            <tr style="background: #f3e8ff;">
                                <td colspan="3" style="text-align: center; font-weight: bold; font-size: 8px; text-transform: uppercase; padding: 3px; border: 1px solid #000;">Semi Final Y</td>
                            </tr>
                            @php $sy = $bracketData['semi_y']; @endphp
                            @if($sy)
                                <tr class="{{ $sy->result?->winner_faculty_id === $sy->faculty_a_id ? 'medal-gold' : '' }}">
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 9px; font-weight: bold;">{{ $sy->facultyA?->short_name ?? 'TBD' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 11px; font-weight: bold; text-align: center; width: 30px;">{{ $sy->result?->faculty_a_score ?? '-' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 8px; text-align: center; width: 20px;">
                                        @if($sy->result?->winner_faculty_id === $sy->faculty_a_id) ✓ @endif
                                    </td>
                                </tr>
                                <tr class="{{ $sy->result?->winner_faculty_id === $sy->faculty_b_id ? 'medal-gold' : '' }}">
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 9px; font-weight: bold;">{{ $sy->facultyB?->short_name ?? 'TBD' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 11px; font-weight: bold; text-align: center;">{{ $sy->result?->faculty_b_score ?? '-' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 8px; text-align: center;">
                                        @if($sy->result?->winner_faculty_id === $sy->faculty_b_id) ✓ @endif
                                    </td>
                                </tr>
                            @else
                                <tr><td colspan="3" style="border: 1px solid #000; padding: 6px; text-align: center; color: #999; font-size: 8px;">TBD</td></tr>
                            @endif
                        </table>
                    </td>

                    <td style="width: 16%; vertical-align: middle; text-align: center; font-size: 16px; color: #999;">
                        →<br><br>→
                    </td>

                    <td style="width: 42%; vertical-align: middle; padding: 4px;">
                        {{-- Final --}}
                        <table class="data" style="margin-bottom: 0;">
                            <tr style="background: #fef3c7;">
                                <td colspan="3" style="text-align: center; font-weight: bold; font-size: 8px; text-transform: uppercase; padding: 3px; border: 1px solid #000;">🏆 Final</td>
                            </tr>
                            @php $fin = $bracketData['final']; @endphp
                            @if($fin)
                                <tr class="{{ $fin->result?->winner_faculty_id === $fin->faculty_a_id ? 'medal-gold' : '' }}">
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 9px; font-weight: bold;">{{ $fin->facultyA?->short_name ?? 'TBD' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 11px; font-weight: bold; text-align: center; width: 30px;">{{ $fin->result?->faculty_a_score ?? '-' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 8px; text-align: center; width: 20px;">
                                        @if($fin->result?->winner_faculty_id === $fin->faculty_a_id) 🥇 @endif
                                    </td>
                                </tr>
                                <tr class="{{ $fin->result?->winner_faculty_id === $fin->faculty_b_id ? 'medal-gold' : '' }}">
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 9px; font-weight: bold;">{{ $fin->facultyB?->short_name ?? 'TBD' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 11px; font-weight: bold; text-align: center;">{{ $fin->result?->faculty_b_score ?? '-' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 8px; text-align: center;">
                                        @if($fin->result?->winner_faculty_id === $fin->faculty_b_id) 🥇 @endif
                                    </td>
                                </tr>
                            @else
                                <tr><td colspan="3" style="border: 1px solid #000; padding: 6px; text-align: center; color: #999; font-size: 8px;">TBD</td></tr>
                            @endif
                        </table>

                        <div style="height: 12px;"></div>

                        {{-- 3rd Place --}}
                        <table class="data" style="margin-bottom: 0;">
                            <tr style="background: #fff7ed;">
                                <td colspan="3" style="text-align: center; font-weight: bold; font-size: 8px; text-transform: uppercase; padding: 3px; border: 1px solid #000;">🥉 3rd Place</td>
                            </tr>
                            @php $tp = $bracketData['third_place']; @endphp
                            @if($tp)
                                <tr class="{{ $tp->result?->winner_faculty_id === $tp->faculty_a_id ? 'medal-bronze' : '' }}">
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 9px; font-weight: bold;">{{ $tp->facultyA?->short_name ?? 'TBD' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 11px; font-weight: bold; text-align: center; width: 30px;">{{ $tp->result?->faculty_a_score ?? '-' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 8px; text-align: center; width: 20px;">
                                        @if($tp->result?->winner_faculty_id === $tp->faculty_a_id) 🥉 @endif
                                    </td>
                                </tr>
                                <tr class="{{ $tp->result?->winner_faculty_id === $tp->faculty_b_id ? 'medal-bronze' : '' }}">
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 9px; font-weight: bold;">{{ $tp->facultyB?->short_name ?? 'TBD' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 11px; font-weight: bold; text-align: center;">{{ $tp->result?->faculty_b_score ?? '-' }}</td>
                                    <td style="border: 1px solid #000; padding: 4px 6px; font-size: 8px; text-align: center;">
                                        @if($tp->result?->winner_faculty_id === $tp->faculty_b_id) 🥉 @endif
                                    </td>
                                </tr>
                            @else
                                <tr><td colspan="3" style="border: 1px solid #000; padding: 6px; text-align: center; color: #999; font-size: 8px;">TBD</td></tr>
                            @endif
                        </table>
                    </td>
                </tr>
            </table>
        @endif

        {{-- ═══ FOOTER ═══ --}}
        <div class="generated">
            Generated on {{ now()->format('d M Y, h:i A') }} &bull; SAF UTeM &bull; {{ $edition->name }}
        </div>
    </div>
</body>
</html>
