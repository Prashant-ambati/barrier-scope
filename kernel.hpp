// Independent closed form conditioned on utility availability.
array<double, 5> load() { return {.01, .04, .08, .10, .20}; }
Table run(const array<double, 5> &p) {
  const int prices[] = {5, 2, 3, 2, 6};
  Table candidates, output;
  for (int mask = 0; mask < 32; mask++) {
    int cost = 0;
    for (int k = 0; k < 5; k++)
      if (mask >> k & 1)
        cost += prices[k];
    Row x = {double(mask), double(cost)};
    for (int stress : {-1, 0, 3}) {
      auto q = p;
      if (stress >= 0)
        q[stress] = min(1., 3 * q[stress]);
      for (int k = 0; k < 5; k++)
        if (mask >> k & 1)
          q[k] *= .5;
      auto [c, s, v, h, m] = q;
      x.push_back(2000 * m * (c + (1 - c) * (1 - (1 - s) * (1 - v)) * h));
    }
    candidates.push_back(x);
  }
  for (int budget = 0; budget <= 18; budget++) {
    double minimum[] = {1e9, 1e9, 1e9};
    for (auto &x : candidates)
      if (x[1] <= budget)
        for (int i = 0; i < 3; i++)
          minimum[i] = min(minimum[i], x[i + 2]);
    array<double, 3> best = {1e9, 0, 0};
    size_t winner = 0;
    for (auto &x : candidates)
      if (x[1] <= budget) {
        double regret = 0;
        for (int i = 0; i < 3; i++)
          regret = max(regret, x[i + 2] - minimum[i]);
        array<double, 3> key = {regret, x[1], x[0]};
        if (key < best) {
          best = key;
          winner = output.size();
        }
        output.push_back(
            {double(budget), x[0], x[1], x[2], x[3], x[4], regret, 0});
      }
    output.at(winner).back() = 1;
  }
  return output;
}
