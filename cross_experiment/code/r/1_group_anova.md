---
title: "Cross experiment (Experiment 1 implicit vs Experiment 2 explicit): benefit ANOVA"
output: github_document
---


``` r
library(ez)
library(dplyr)
library(tidyr)
library(ggplot2)
library(afex)
library(emmeans)
```


``` r
experiment_folder <- file.path("..", "..")
experiment_name   <- "Cross experiment"

group_folder <- file.path(experiment_folder, "dataset")

benefit_file <- file.path(group_folder, "cross_experiment_benefit_long.tsv")
```

# Benefit ANOVA: group (between) x experiment (between) x frequency (within)


``` r
benefit <- read.delim(benefit_file)

# "sub" (sub-01, sub-02, ...) repeats across groups and experiments,
# so make a unique participant id from subject x group x experiment
benefit$sub <- paste(benefit$sub, benefit$group, benefit$experiment, sep = "-")

benefit$sub        <- factor(benefit$sub)
benefit$group      <- factor(benefit$group)
benefit$experiment <- factor(benefit$experiment, levels = c("experiment_1", "experiment_2"))
benefit$frequency  <- factor(benefit$frequency, levels = c("hf", "lf"))
head(benefit)
```

```
##                       sub group frequency   experiment rt_benefit
## 1 sub-01-old-experiment_1   old        hf experiment_1      244.0
## 2 sub-01-old-experiment_1   old        lf experiment_1      297.0
## 3 sub-02-old-experiment_1   old        hf experiment_1      -77.0
## 4 sub-02-old-experiment_1   old        lf experiment_1      238.0
## 5 sub-03-old-experiment_1   old        hf experiment_1      230.5
## 6 sub-03-old-experiment_1   old        lf experiment_1      -62.5
```

``` r
# each participant should have exactly one hf and one lf benefit
stopifnot(all(table(benefit$sub) == 2))
table(benefit$group, benefit$experiment) / 2   # number of participants per cell
```

```
##        
##         experiment_1 experiment_2
##   old             20           21
##   young           25           21
```

``` r
anova_result <- ezANOVA(
  data     = benefit,
  dv       = rt_benefit,
  wid      = sub,
  within   = .(frequency),
  between  = .(group, experiment),
  detailed = TRUE,
  type     = 3
)
```

```
## Warning: Data is unbalanced (unequal N per group). Make sure you specified a
## well-considered value for the type argument to ezANOVA().
```

``` r
anova_result$ANOVA
```

```
##                       Effect DFn DFd         SSn     SSd         F            p
## 1                (Intercept)   1  83 8039395.292 8196550 81.408619 5.882006e-14
## 2                      group   1  83 2201262.144 8196550 22.290447 9.408090e-06
## 3                 experiment   1  83  628593.945 8196550  6.365275 1.354580e-02
## 5                  frequency   1  83  495230.962 1324548 31.032596 3.061869e-07
## 4           group:experiment   1  83  393859.185 8196550  3.988302 4.909393e-02
## 6            group:frequency   1  83  395573.614 1324548 24.787780 3.424933e-06
## 7       experiment:frequency   1  83    4328.592 1324548  0.271242 6.038865e-01
## 8 group:experiment:frequency   1  83   37973.190 1324548  2.379509 1.267404e-01
##   p<.05         ges
## 1     * 0.457811469
## 2     * 0.187783185
## 3     * 0.061932317
## 5     * 0.049442361
## 4     * 0.039723740
## 6     * 0.039889756
## 7       0.000454425
## 8       0.003972477
```

# Simple effects: experiment | group and frequency | group

Follow-ups for the significant group x experiment and group x frequency interactions,
taken directly from the full model.


``` r
fit_all <- aov_ez(
  id      = "sub",
  dv      = "rt_benefit",
  data    = benefit,
  between = c("group", "experiment"),
  within  = "frequency",
  type    = 3
)
```

```
## Contrasts set to contr.sum for the following variables: group, experiment
```

``` r
# experiment | group: experiment_2 - experiment_1 (benefit averaged over hf and lf)
emm_exp <- emmeans(fit_all, ~ experiment | group, model = "multivariate")
exp_by_group <- as.data.frame(contrast(emm_exp, method = "revpairwise", adjust = "none"))
exp_by_group$p_fdr <- p.adjust(exp_by_group$p.value, method = "BH")

# frequency | group: hf - lf (averaged over experiment 1 and 2)
emm_freq <- emmeans(fit_all, ~ frequency | group, model = "multivariate")
freq_by_group <- as.data.frame(contrast(emm_freq, method = "pairwise", adjust = "none"))
freq_by_group$p_fdr <- p.adjust(freq_by_group$p.value, method = "BH")

emm_exp
```

```
## group = old:
##  experiment   emmean   SE df lower.CL upper.CL
##  experiment_1  220.5 49.7 83   121.71      319
##  experiment_2  436.7 48.5 83   340.23      533
## 
## group = young:
##  experiment   emmean   SE df lower.CL upper.CL
##  experiment_1   90.3 44.4 83     1.88      179
##  experiment_2  115.4 48.5 83    18.97      212
## 
## Results are averaged over the levels of: frequency 
## Confidence level used: 0.95
```

``` r
exp_by_group
```

```
## group = old:
##  contrast                     estimate       SE df t.ratio p.value     p_fdr
##  experiment_2 - experiment_1 216.14107 69.42706 83   3.113  0.0025 0.0050783
## 
## group = young:
##  contrast                     estimate       SE df t.ratio p.value     p_fdr
##  experiment_2 - experiment_1  25.14667 65.77499 83   0.382  0.7032 0.7032060
## 
## Results are averaged over the levels of: frequency
```

``` r
emm_freq
```

```
## group = old:
##  frequency emmean   SE df lower.CL upper.CL
##  hf         430.0 42.1 83    346.3      514
##  lf         227.2 32.0 83    163.5      291
## 
## group = young:
##  frequency emmean   SE df lower.CL upper.CL
##  hf         108.5 39.9 83     29.2      188
##  lf          97.2 30.4 83     36.8      158
## 
## Results are averaged over the levels of: experiment 
## Confidence level used: 0.95
```

``` r
freq_by_group
```

```
## group = old:
##  contrast  estimate       SE df t.ratio p.value     p_fdr
##  hf - lf  202.78869 27.90918 83   7.266 <0.0001 0.0000000
## 
## group = young:
##  contrast  estimate       SE df t.ratio p.value     p_fdr
##  hf - lf   11.37905 26.44108 83   0.430  0.6681 0.6680529
## 
## Results are averaged over the levels of: experiment
```

# Effect size (Cohen's d) and 95% CI


``` r
library(effectsize)

benefit_wide <- benefit %>%
  pivot_wider(id_cols = c(sub, group, experiment), names_from = frequency, values_from = rt_benefit) %>%
  mutate(mean_benefit = (hf + lf) / 2,
         hf_minus_lf  = hf - lf)

effect_exp_by_group  <- data.frame()
effect_freq_by_group <- data.frame()

for (g in levels(benefit$group)) {

  one_group <- benefit_wide[benefit_wide$group == g, ]

  # experiment | group (independent samples, pooled SD): d = (mean_exp2 - mean_exp1) / sd_pooled
  x2 <- one_group$mean_benefit[one_group$experiment == "experiment_2"]
  x1 <- one_group$mean_benefit[one_group$experiment == "experiment_1"]
  tt <- t.test(x2, x1, var.equal = TRUE)
  d  <- cohens_d(x2, x1, pooled_sd = TRUE, ci = 0.95)
  effect_exp_by_group <- rbind(effect_exp_by_group, data.frame(
    group = g, contrast = "experiment_2 - experiment_1", n_exp1 = length(x1), n_exp2 = length(x2),
    mean_exp1 = mean(x1), mean_exp2 = mean(x2), mean_diff = mean(x2) - mean(x1),
    ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
    d = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
  ))

  # frequency | group (paired, both experiments pooled): d_z = mean(hf - lf) / sd(hf - lf)
  diff <- one_group$hf_minus_lf
  tt   <- t.test(diff, mu = 0)
  d    <- cohens_d(diff, mu = 0, ci = 0.95)
  effect_freq_by_group <- rbind(effect_freq_by_group, data.frame(
    group = g, contrast = "hf - lf", n = length(diff),
    mean_diff = mean(diff), ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
    d_z = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
  ))
}

effect_exp_by_group
```

```
##   group                    contrast n_exp1 n_exp2 mean_exp1 mean_exp2 mean_diff
## 1   old experiment_2 - experiment_1     20     21  220.5375  436.6786 216.14107
## 2 young experiment_2 - experiment_1     25     21   90.2700  115.4167  25.14667
##    ci95_low ci95_high         d  d_ci95_low d_ci95_high
## 1  16.02986 416.25228 0.6825943  0.04776184   1.3091857
## 2 -13.84198  64.13531 0.3847652 -0.20304622   0.9682956
```

``` r
effect_freq_by_group
```

```
##   group contrast  n mean_diff   ci95_low ci95_high       d_z d_ci95_low
## 1   old  hf - lf 41 203.75610 125.421284 282.09091 0.8210061  0.4623932
## 2 young  hf - lf 46  13.08696  -9.807578  35.98149 0.1697500 -0.1222667
##   d_ci95_high
## 1   1.1719065
## 2   0.4599119
```


``` r
knitr::knit("1_group_anova.rmd", "1_group_anova.md")
```

```
## 
## 
## processing file: 1_group_anova.rmd
```

```
## 1/12                   
## 2/12 [unnamed-chunk-13]
## 3/12                   
## 4/12 [unnamed-chunk-14]
## 5/12                   
## 6/12 [unnamed-chunk-15]
## 7/12                   
## 8/12 [unnamed-chunk-16]
## 9/12                   
## 10/12 [unnamed-chunk-17]
## 11/12                   
## 12/12 [unnamed-chunk-18]
```

```
## output file: 1_group_anova.md
```

```
## [1] "1_group_anova.md"
```
