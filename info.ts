// ============================================================
//  The words about each game: its name, the computational
//  thinking skill it trains, a one-line explanation and a tip
//  for every level. English and Bahasa Melayu side by side.
//  The tests check every line fits on the screen.
// ============================================================

namespace info {
    export function name(g: number): string {
        if (g == pz.G_ROBOT) return txt.T("Robot Route", "Laluan Robot")
        if (g == pz.G_PATTERN) return txt.T("What's Next?", "Seterusnya?")
        if (g == pz.G_PARTS) return txt.T("Pixel Parts", "Pecah Piksel")
        return txt.T("Lamp Logic", "Logik Lampu")
    }

    /** the computational thinking skill, in capitals for the tiny font */
    export function skill(g: number): string {
        if (g == pz.G_ROBOT) return txt.T("ALGORITHM", "ALGORITMA")
        if (g == pz.G_PATTERN) return txt.T("PATTERNS", "CORAK")
        if (g == pz.G_PARTS) return txt.T("DECOMPOSITION", "LERAIAN")
        return txt.T("LOGIC", "LOGIK")
    }

    export function about(g: number): string {
        if (g == pz.G_ROBOT)
            return txt.T("An algorithm is a list of steps, done in order.",
                "Algoritma ialah senarai langkah mengikut urutan.")
        if (g == pz.G_PATTERN)
            return txt.T("Spot the rule that repeats, then use it.",
                "Cari peraturan berulang dan gunakannya.")
        if (g == pz.G_PARTS)
            return txt.T("Break a big problem into small parts.",
                "Pecahkan masalah besar kepada bahagian kecil.")
        return txt.T("Use true and false rules to decide.",
            "Guna peraturan benar/palsu untuk membuat keputusan.")
    }

    const TIPS_EN = [
        [
            "Fill the slots with FORWARD steps so the robot reaches the flag. Press A to run.",
            "The bent arrows turn the robot left or right on the spot.",
            "Pick up the chip on the way. Walls block the robot.",
            "Two chips this time. Plan the route before you start!",
            "New: F is a function. Fill the F row once, then use F again and again in the main row.",
            "Walk around the square and come home. Which steps repeat?",
            "Two staircases! The same F works for both.",
            "Up the hill and down again. F works whichever way the robot faces!",
        ], [
            "Colours take turns. Which one comes next?",
            "Now the pattern repeats in threes.",
            "Find the part that repeats, like A A B, A A B.",
            "The numbers grow by the same step each time.",
            "The arrow turns the same way every time.",
            "Count the dots, or count backwards!",
            "Two rules at once! Watch shape and colour, or how numbers change.",
            "The gap can be anywhere now. Use the tiles on both sides.",
        ], [
            "This picture is made of 2 parts. Pick them with A.",
            "Break the box into its sides.",
            "Some parts don't belong. Leave them out!",
            "Green is right. Red is not in the goal.",
            "Three parts this time.",
            "Build the heart from the top to the tip.",
            "Parts can overlap. That's OK!",
            "Four parts make the castle.",
        ], [
            "AND gives 1 only when BOTH inputs are 1. Light the lamp!",
            "OR gives 1 when at least one input is 1.",
            "NOT flips it: 1 becomes 0, 0 becomes 1.",
            "Two lamps! One must be ON, one must be OFF.",
            "Three switches. Follow each wire step by step.",
            "Three layers of gates. Work backwards from the lamps.",
            "Four switches, two lamps.",
            "Three lamps. Can you do it with the fewest flips?",
        ],
    ]

    const TIPS_MS = [
        [
            "Isi slot dengan langkah KE DEPAN supaya robot sampai ke bendera. Tekan A untuk jalan.",
            "Anak panah bengkok memusingkan robot ke kiri atau ke kanan di tempatnya.",
            "Kutip cip dalam perjalanan. Dinding menghalang robot.",
            "Dua cip kali ini. Rancang laluan sebelum mula!",
            "Baharu: F ialah fungsi. Isi baris F sekali, kemudian guna F berulang kali dalam baris utama.",
            "Jalan keliling segi empat dan pulang. Langkah mana yang berulang?",
            "Dua tangga! F yang sama boleh digunakan untuk kedua-duanya.",
            "Naik bukit dan turun semula. F tetap berfungsi walau ke mana robot menghadap!",
        ], [
            "Warna bergilir-gilir. Warna apa seterusnya?",
            "Kini corak berulang setiap tiga.",
            "Cari bahagian yang berulang, seperti A A B, A A B.",
            "Nombor bertambah dengan langkah yang sama setiap kali.",
            "Anak panah berpusing ke arah yang sama setiap kali.",
            "Kira titik, atau kira ke belakang!",
            "Dua peraturan serentak! Perhati bentuk dan warna, atau perubahan nombor.",
            "Ruang kosong boleh berada di mana-mana. Guna petak di kedua-dua belah.",
        ], [
            "Gambar ini dibina daripada 2 bahagian. Pilih dengan A.",
            "Pecahkan kotak kepada sisi-sisinya.",
            "Ada bahagian yang tidak sepadan. Jangan pilih!",
            "Hijau betul. Merah tiada dalam sasaran.",
            "Tiga bahagian kali ini.",
            "Bina hati dari atas hingga ke hujung.",
            "Bahagian boleh bertindih. Tidak mengapa!",
            "Empat bahagian membina istana.",
        ], [
            "DAN memberi 1 hanya jika KEDUA-DUA input ialah 1. Nyalakan lampu!",
            "ATAU memberi 1 jika sekurang-kurangnya satu input ialah 1.",
            "TAK menterbalikkan: 1 menjadi 0, 0 menjadi 1.",
            "Dua lampu! Satu mesti NYALA, satu mesti PADAM.",
            "Tiga suis. Ikut setiap wayar langkah demi langkah.",
            "Tiga lapisan get. Fikir ke belakang dari lampu.",
            "Empat suis, dua lampu.",
            "Tiga lampu. Boleh selesaikan dengan tukaran paling sedikit?",
        ],
    ]

    export function tip(g: number, L: number): string {
        return txt.T(TIPS_EN[g][L], TIPS_MS[g][L])
    }
}
