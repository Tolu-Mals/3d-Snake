export default function ScoreBoard({ score, gameOver }: { score: number, gameOver: boolean }) {
  return (
    <div className="flex flex-col items-center md:items-start bg-[#222222] p-5 rounded-md">
      <div className="text-neutral-400 text-sm mb-1 font-medium">Score</div>
      <div className="text-4xl font-bold text-white tracking-tight">
        {score.toString().padStart(4, '0')}
      </div>
      {gameOver && (
        <div className="mt-3 text-[#E5FF00] font-medium text-sm tracking-wide uppercase">
          Game Over
        </div>
      )}
    </div>
  );
}
