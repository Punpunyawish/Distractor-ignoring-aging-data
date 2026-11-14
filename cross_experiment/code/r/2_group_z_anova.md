---
title: "Cross experiment (Experiment 1 implicit vs Experiment 2 explicit): z-scored benefit ANOVA"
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

benefit_file <- file.path(group_folder, "cross_experiment_z_benefit_long.tsv")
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
##                       sub group frequency   experiment   z_benefit
## 1 sub-01-old-experiment_1   old        hf experiment_1  0.23763828
## 2 sub-01-old-experiment_1   old        lf experiment_1  0.28925643
## 3 sub-02-old-experiment_1   old        hf experiment_1 -0.05854158
## 4 sub-02-old-experiment_1   old        lf experiment_1  0.18094671
## 5 sub-03-old-experiment_1   old        hf experiment_1  0.20297793
## 6 sub-03-old-experiment_1   old        lf experiment_1 -0.05503740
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
  dv       = z_benefit,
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
##                       Effect DFn DFd          SSn       SSd           F
## 1                (Intercept)   1  83 22.586880468 13.841252 135.4437482
## 2                      group   1  83  0.031721723 13.841252   0.1902214
## 3                 experiment   1  83  1.119577116 13.841252   6.7136195
## 5                  frequency   1  83  0.851541705  2.891702  24.4416479
## 4           group:experiment   1  83  0.221662800 13.841252   1.3292159
## 6            group:frequency   1  83  0.345467609  2.891702   9.9158944
## 7       experiment:frequency   1  83  0.006917217  2.891702   0.1985436
## 8 group:experiment:frequency   1  83  0.098032189  2.891702   2.8138002
##              p p<.05          ges
## 1 3.989808e-19     * 0.5744398640
## 2 6.638647e-01       0.0018921763
## 3 1.130085e-02     * 0.0627125138
## 5 3.933434e-06     * 0.0484257104
## 4 2.522543e-01       0.0130738902
## 6 2.277615e-03     * 0.0202283099
## 7 6.570590e-01       0.0004132181
## 8 9.721897e-02       0.0058245065
```

# Follow-ups: experiment main effect and frequency | group

On z-scored benefit, group x experiment is not significant, so experiment is not split by group:
only the experiment main effect is reported (its test is the experiment F in the ANOVA above).
group x frequency is significant, so frequency is followed up within each group.


``` r
fit_all <- aov_ez(
  id      = "sub",
  dv      = "z_benefit",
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
# experiment main effect: experiment_2 - experiment_1 (averaged over group and frequency)
emm_exp <- emmeans(fit_all, ~ experiment, model = "multivariate")
```

```
## NOTE: Results may be misleading due to involvement in interactions
```

``` r
exp_main <- as.data.frame(contrast(emm_exp, method = "revpairwise", adjust = "none"))

# frequency | group: hf - lf (averaged over experiment 1 and 2)
emm_freq <- emmeans(fit_all, ~ frequency | group, model = "multivariate")
freq_by_group <- as.data.frame(contrast(emm_freq, method = "pairwise", adjust = "none"))
freq_by_group$p_fdr <- p.adjust(freq_by_group$p.value, method = "BH")

emm_exp
```

```
##  experiment   emmean     SE df lower.CL upper.CL
##  experiment_1  0.281 0.0433 83    0.195    0.367
##  experiment_2  0.442 0.0446 83    0.353    0.531
## 
## Results are averaged over the levels of: group, frequency 
## Confidence level used: 0.95
```

``` r
exp_main
```

```
##  contrast                     estimate         SE df t.ratio p.value
##  experiment_2 - experiment_1 0.1610079 0.06213965 83   2.591  0.0113
## 
## Results are averaged over the levels of: group, frequency
```

``` r
emm_freq
```

```
## group = old:
##  frequency emmean     SE df lower.CL upper.CL
##  hf         0.490 0.0548 83    0.381    0.599
##  lf         0.260 0.0438 83    0.173    0.347
## 
## group = young:
##  frequency emmean     SE df lower.CL upper.CL
##  hf         0.374 0.0519 83    0.270    0.477
##  lf         0.323 0.0415 83    0.240    0.405
## 
## Results are averaged over the levels of: experiment 
## Confidence level used: 0.95
```

``` r
freq_by_group
```

```
## group = old:
##  contrast   estimate         SE df t.ratio p.value     p_fdr
##  hf - lf  0.22985647 0.04123728 83   5.574 <0.0001 0.0000006
## 
## group = young:
##  contrast   estimate         SE df t.ratio p.value     p_fdr
##  hf - lf  0.05097975 0.03906807 83   1.305  0.1955 0.1955347
## 
## Results are averaged over the levels of: experiment
```

# Effect size (Cohen's d) and 95% CI


``` r
library(effectsize)

benefit_wide <- benefit %>%
  pivot_wider(id_cols = c(sub, group, experiment), names_from = frequency, values_from = z_benefit) %>%
  mutate(mean_benefit = (hf + lf) / 2,
         hf_minus_lf  = hf - lf)

# experiment main effect (independent samples, both groups pooled, pooled SD):
# d = (mean_exp2 - mean_exp1) / sd_pooled
x2 <- benefit_wide$mean_benefit[benefit_wide$experiment == "experiment_2"]
x1 <- benefit_wide$mean_benefit[benefit_wide$experiment == "experiment_1"]
tt <- t.test(x2, x1, var.equal = TRUE)
d  <- cohens_d(x2, x1, pooled_sd = TRUE, ci = 0.95)
effect_exp_main <- data.frame(
  contrast = "experiment_2 - experiment_1", n_exp1 = length(x1), n_exp2 = length(x2),
  mean_exp1 = mean(x1), mean_exp2 = mean(x2), mean_diff = mean(x2) - mean(x1),
  ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
  d = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
)

effect_freq_by_group <- data.frame()

for (g in levels(benefit$group)) {

  one_group <- benefit_wide[benefit_wide$group == g, ]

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

effect_exp_main
```

```
##                      contrast n_exp1 n_exp2 mean_exp1 mean_exp2 mean_diff
## 1 experiment_2 - experiment_1     45     42 0.2835621 0.4420955 0.1585334
##     ci95_low ci95_high         d d_ci95_low d_ci95_high
## 1 0.03572278 0.2813441 0.5506662  0.1205497   0.9776632
```

``` r
effect_freq_by_group
```

```
##   group contrast  n  mean_diff   ci95_low ci95_high       d_z  d_ci95_low
## 1   old  hf - lf 41 0.23070983  0.1500855 0.3113342 0.9032136  0.53501624
## 2 young  hf - lf 46 0.05622317 -0.0252809 0.1377272 0.2048514 -0.08830703
##   d_ci95_high
## 1   1.2633381
## 2   0.4957857
```


``` r
knitr::knit("2_group_z_anova.rmd", "2_group_z_anova.md")
```

```
## 
## 
## processing file: 2_group_z_anova.rmd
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
## output file: 2_group_z_anova.md
```

```
## [1] "2_group_z_anova.md"
```
