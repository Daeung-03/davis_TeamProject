export const dummyData = (() => {
  // 1. 역별 기본 특징 정의 (weights는 연령대별 가중치)
  const stations = {
    stationA: { name: '강남역', similar: ['stationC', 'stationD', 'stationB'], weights: { adult: 60, student: 20, teen: 15, child: 3, privileged: 2 }, peakHour: 18 },
    stationB: { name: '홍대입구역', similar: ['stationA', 'stationD', 'stationE'], weights: { adult: 40, student: 30, teen: 25, child: 3, privileged: 2 }, peakHour: 20 },
    // 잠실, 성수, 이태원은 아동(child) 가중치를 30 이상으로 대폭 높임 & 서로를 무조건 포함
    stationC: { name: '잠실역', similar: ['stationD', 'stationE', 'stationA'], weights: { adult: 30, student: 15, teen: 15, child: 35, privileged: 5 }, peakHour: 14 },
    stationD: { name: '성수역', similar: ['stationC', 'stationE', 'stationB'], weights: { adult: 35, student: 20, teen: 10, child: 30, privileged: 5 }, peakHour: 16 },
    stationE: { name: '이태원역', similar: ['stationC', 'stationD', 'stationB'], weights: { adult: 45, student: 10, teen: 10, child: 30, privileged: 5 }, peakHour: 21 },
  };

  const result = {};

  Object.entries(stations).forEach(([id, info]) => {
    const hourlyData = [];
    // 가장 비중이 높은 연령대가 최대 100명에 근접하도록 기준점 설정
    const maxWeight = Math.max(...Object.values(info.weights)); 

    for (let hour = 0; hour <= 24; hour++) {
      const row = { hour, weekday: {}, weekend: {} };

      if (hour >= 0 && hour <= 5) {
        // 00:00 ~ 05:00은 무조건 0명
        ['weekday', 'weekend'].forEach(day => {
          row[day] = { adult: 0, student: 0, teen: 0, child: 0, privileged: 0 };
        });
      } else {
        // 피크타임에 가까울수록 인원이 많아지도록 계산
        const distance = Math.abs(hour - info.peakHour);
        const timeMultiplier = Math.max(0.1, 1 - (distance * 0.15));

        ['weekday', 'weekend'].forEach(day => {
          const weekendBoost = (day === 'weekend' && id !== 'stationA') ? 1.3 : 1.0;
          const randomJitter = 0.8 + (Math.random() * 0.4); // 0.8 ~ 1.2의 무작위 변수

          Object.entries(info.weights).forEach(([age, weight]) => {
            // 각 row(시간대별/요일별/연령대) 최대 100명을 넘지 않게 조절
            let count = Math.round((weight / maxWeight) * 100 * timeMultiplier * weekendBoost * randomJitter);
            row[day][age] = Math.min(100, Math.max(0, count));
          });
        });
      }
      hourlyData.push(row);
    }
    result[id] = { ...info, hourlyData };
  });

  return result;
})();