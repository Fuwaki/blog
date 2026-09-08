import { useEffect, useState } from 'react';
import './like-button.css';

/**
 * 喜欢按钮示例：一个前端交互"岛屿"。
 * 计数只存在本机 localStorage —— 纯演示，没有后端、没有真实验证。
 * 想给文章加真反馈（评论/点赞入库）需要后端服务，见 README 的讨论。
 */
export default function LikeButton({ id }: { id: string }) {
	const key = `like:${id}`;
	const [count, setCount] = useState(0);
	const [liked, setLiked] = useState(false);

	useEffect(() => {
		const stored = localStorage.getItem(key);
		if (stored !== null) {
			setCount(Number(stored) || 0);
			setLiked(true);
		}
	}, [key]);

	const toggle = () => {
		const next = liked ? count - 1 : count + 1;
		setCount(next);
		setLiked(!liked);
		localStorage.setItem(key, String(next));
	};

	return (
		<button
			type="button"
			className={liked ? 'like-btn liked' : 'like-btn'}
			onClick={toggle}
			aria-pressed={liked}
		>
			<span className="heart" aria-hidden="true">
				{liked ? '❤️' : '🤍'}
			</span>
			<span className="label">{liked ? '已喜欢' : '喜欢这篇文章'}</span>
			<span className="count">{count}</span>
		</button>
	);
}
