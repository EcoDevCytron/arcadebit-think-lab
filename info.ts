// ============================================================
//  The words about each game: its name, the computational
//  thinking skill it trains, a one-line explanation and a tip
//  for every level (12 per game). English and Bahasa Malaysia side by side.
//  The tests check every line fits on the screen.
// ============================================================

namespace info {
    export function name(g: number): string {
        if (g == pz.G_ROBOT) return txt.T("Robot Route", "Laluan Robot")
        if (g == pz.G_PATTERN) return txt.T("What's Next?", "Seterusnya?")
        if (g == pz.G_PARTS) return txt.T("Pixel Parts", "Pecah Piksel")
        return txt.T("Bug Hunt", "Cari Pepijat")
    }

    /** the computational thinking skill, in capitals for the tiny font */
    export function skill(g: number): string {
        if (g == pz.G_ROBOT) return txt.T("ALGORITHM", "ALGORITMA")
        if (g == pz.G_PATTERN) return txt.T("PATTERNS", "CORAK")
        if (g == pz.G_PARTS) return txt.T("DECOMPOSITION", "LERAIAN")
        return txt.T("DEBUGGING", "NYAHPEPIJAT")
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
        return txt.T("Find and fix the mistakes in the copy.",
            "Cari dan betulkan kesilapan dalam salinan.")
    }

    const TIPS_EN = [
        [
            "Fill the slots with FORWARD steps so the robot reaches the flag. Press A to run.",
            "A longer walk! Count the squares to the flag.",
            "The bent arrows turn the robot on the spot. Turn right to go down.",
            "This time, turn left to go up.",
            "A wall is in the way. Turn, go up, then turn again to the flag.",
            "Walk over the chip to pick it up, then stop on the flag.",
            "Get the chip first, then turn to reach the flag.",
            "Two chips and some walls. Plan your route before you start!",
            "New: REPEAT! Move right to the purple box and choose how many times the row runs.",
            "Climb the stairs: write one step, then repeat it. How many times?",
            "Walk around the square and come home. Which steps repeat?",
            "A long staircase. Find the steps that repeat, then set REPEAT.",
        ], [
            "Colours take turns. Which one comes next?",
            "Now the shapes take turns.",
            "The pattern repeats in threes.",
            "Find the part that repeats, like A A B, A A B.",
            "Watch the lit pixel walk around the square.",
            "The arrow turns the same way every time.",
            "Count the dots. One more each time!",
            "A mix of the patterns you have seen so far.",
            "Count on: the numbers go up by the same step.",
            "Two rules at once! Watch the shape AND the colour.",
            "Bigger jumps: arrows and pixels can skip a place.",
            "The gap can be anywhere now. Use the tiles on both sides.",
        ], [
            "This picture is made of 2 parts. Pick them with A.",
            "The letter T: a bar on top and a line down.",
            "Break the box into its sides.",
            "Some parts don't belong. Leave them out!",
            "Three parts make the letter H.",
            "Green is right. Red is not in the goal.",
            "Roof, walls and a door. Which part is extra?",
            "Three parts this time.",
            "Build the heart from the top to the tip.",
            "Parts can overlap. That's OK!",
            "Four parts make the flower.",
            "Four parts make the castle.",
        ], [
            "The copy has 1 bug: a wrong pixel. Move with the D-pad, then press A to fix it.",
            "Compare the copy with the goal, one row at a time.",
            "Two bugs this time. The bug count shows how many are left.",
            "Now in colour! A bug can be an extra pixel or a missing one.",
            "Look along each row from left to right.",
            "Three bugs are hiding in this mushroom.",
            "Check the top, the middle, then the bottom.",
            "Tricky! These bugs are pixels with the wrong colour.",
            "Four bugs. Fixing a pixel that was right costs stars!",
            "Wrong colours again. Look closely at every apple and leaf.",
            "Five bugs! Take your time.",
            "The last one: five wrong colours. Good luck, bug hunter!",
        ],
    ]

    const TIPS_MS = [
        [
            "Isi slot dengan langkah KE DEPAN supaya robot sampai ke bendera. Tekan A untuk jalan.",
            "Perjalanan lebih jauh! Kira petak hingga ke bendera.",
            "Anak panah bengkok memusingkan robot di tempatnya. Pusing kanan untuk turun.",
            "Kali ini, pusing kiri untuk naik.",
            "Ada dinding menghalang. Pusing, naik, kemudian pusing lagi ke bendera.",
            "Lalu di atas cip untuk mengutipnya, kemudian berhenti di bendera.",
            "Kutip cip dahulu, kemudian pusing untuk ke bendera.",
            "Dua cip dan beberapa dinding. Rancang laluan sebelum mula!",
            "Baharu: ULANG! Gerak ke kotak ungu dan pilih berapa kali baris itu dijalankan.",
            "Panjat tangga: tulis satu anak tangga, kemudian ulang. Berapa kali?",
            "Jalan keliling segi empat dan pulang. Langkah mana yang berulang?",
            "Tangga yang panjang. Cari langkah yang berulang, kemudian tetapkan ULANG.",
        ], [
            "Warna bergilir-gilir. Warna apa seterusnya?",
            "Kini bentuk pula bergilir-gilir.",
            "Corak berulang setiap tiga.",
            "Cari bahagian yang berulang, seperti A A B, A A B.",
            "Perhati piksel yang menyala bergerak keliling segi empat.",
            "Anak panah berpusing ke arah yang sama setiap kali.",
            "Kira titik. Tambah satu setiap kali!",
            "Campuran corak yang telah anda lihat.",
            "Kira ke depan: nombor bertambah dengan langkah yang sama.",
            "Dua peraturan serentak! Perhati bentuk DAN warna.",
            "Lompatan lebih besar: anak panah dan piksel boleh melangkau satu tempat.",
            "Ruang kosong boleh berada di mana-mana. Guna petak di kedua-dua belah.",
        ], [
            "Gambar ini dibina daripada 2 bahagian. Pilih dengan A.",
            "Huruf T: satu palang di atas dan satu garis ke bawah.",
            "Pecahkan kotak kepada sisi-sisinya.",
            "Ada bahagian yang tidak sepadan. Jangan pilih!",
            "Tiga bahagian membina huruf H.",
            "Hijau betul. Merah tiada dalam sasaran.",
            "Bumbung, dinding dan pintu. Bahagian mana yang lebih?",
            "Tiga bahagian kali ini.",
            "Bina hati dari atas hingga ke hujung.",
            "Bahagian boleh bertindih. Tidak mengapa!",
            "Empat bahagian membina bunga.",
            "Empat bahagian membina istana.",
        ], [
            "Salinan ada 1 pepijat: piksel yang salah. Gerak dengan D-pad, tekan A untuk betulkan.",
            "Bandingkan salinan dengan sasaran, satu baris demi satu baris.",
            "Dua pepijat kali ini. Kiraan pepijat menunjukkan berapa yang tinggal.",
            "Kini berwarna! Pepijat boleh jadi piksel lebih atau piksel hilang.",
            "Lihat setiap baris dari kiri ke kanan.",
            "Tiga pepijat bersembunyi dalam cendawan ini.",
            "Semak bahagian atas, tengah, kemudian bawah.",
            "Sukar! Pepijat ini ialah piksel yang salah warna.",
            "Empat pepijat. Menekan piksel yang betul mengurangkan bintang!",
            "Warna salah lagi. Lihat setiap epal dan daun dengan teliti.",
            "Lima pepijat! Ambil masa anda.",
            "Yang terakhir: lima warna salah. Semoga berjaya, pemburu pepijat!",
        ],
    ]

    export function tip(g: number, L: number): string {
        return txt.T(TIPS_EN[g][L], TIPS_MS[g][L])
    }
}
