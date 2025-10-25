
interface AudioWaveformProps {
	waveform: number[];
    step?: number;
    minHeight?: number;
    maxHeight?: number;
    width?: number;
}

const AudioWaveform = ({ waveform = [], maxHeight = 40, minHeight = 0, width = 6, step = 1 }: AudioWaveformProps) => {

	return (
		<div className={`flex gap-1 items-center h-[${maxHeight}px]`}>
			{waveform.filter((_, index) => index % step === 0).map((w, index) => (
				<div
					key={index}
					className={`bg-white w-[${width}px] rounded-full`}
                    style={{ height: `${(w * (maxHeight - minHeight)) + minHeight}px` }}
				></div>
			))}
		</div>
	);
};

export default AudioWaveform;
