/**
 * SudokuEngine - リアルタイム数独生成＆解析ロジック
 */
const SudokuEngine = (function () {

    // 難易度ごとの伏せ数設定
    const DIFFICULTY_CONFIG = {
        beginner: 30,  // はじめて（51マス表示）
        easy: 40,      // らくしょう（41マス表示）
        normal: 50,    // まぁまぁ（31マス表示）
        hard: 54,      // むず（27マス表示）
        superHard: 58  // ちょーむず（23マス表示）
    };

    // 1〜9の配列をランダムシャッフル
    function shuffle(array) {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    // 数字が設置可能か検証
    function isValid(board, row, col, num) {
        for (let i = 0; i < 9; i++) {
            if (board[row * 9 + i] === num) return false;
            if (board[i * 9 + col] === num) return false;
        }
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                if (board[(startRow + r) * 9 + (startCol + c)] === num) return false;
            }
        }
        return true;
    }

    // バックトラッキングによる完成盤面生成
    function fillBoard(board) {
        for (let i = 0; i < 81; i++) {
            if (board[i] === 0) {
                const row = Math.floor(i / 9);
                const col = i % 9;
                const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

                for (const num of numbers) {
                    if (isValid(board, row, col, num)) {
                        board[i] = num;
                        if (fillBoard(board)) return true;
                        board[i] = 0;
                    }
                }
                return false;
            }
        }
        return true;
    }

    // 解の個数をカウント（解が唯一か判定用）
    function countSolutions(board, count = { val: 0 }) {
        for (let i = 0; i < 81; i++) {
            if (board[i] === 0) {
                const row = Math.floor(i / 9);
                const col = i % 9;
                for (let num = 1; num <= 9; num++) {
                    if (isValid(board, row, col, num)) {
                        board[i] = num;
                        countSolutions(board, count);
                        board[i] = 0;
                        if (count.val >= 2) return count.val; // 2つ以上なら早めに抜ける
                    }
                }
                return count.val;
            }
        }
        count.val++;
        return count.val;
    }

    // 問題の生成関数
    function generate(difficultyKey = 'normal') {
        const answer = Array(81).fill(0);
        fillBoard(answer); // 完成盤面を作成

        const puzzle = [...answer];
        const removeCount = DIFFICULTY_CONFIG[difficultyKey] || DIFFICULTY_CONFIG.normal;
        
        const indices = shuffle([...Array(81).keys()]);
        let removed = 0;

        for (const idx of indices) {
            if (removed >= removeCount) break;

            const temp = puzzle[idx];
            puzzle[idx] = 0;

            // 解の唯一性チェック
            const copy = [...puzzle];
            const solCount = countSolutions(copy, { val: 0 });

            if (solCount !== 1) {
                puzzle[idx] = temp; // 複数解ができる場合は元に戻す
            } else {
                removed++;
            }
        }

        return { puzzle, answer };
    }

    return { generate };
})();