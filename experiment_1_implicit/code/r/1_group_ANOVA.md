---
title: "Experiment 1 (implicit): group ANOVA"
output: github_document
---


``` r
options(width = 120)
library(ez)
library(dplyr)
library(tidyr)
library(ggplot2)
library(afex)
library(emmeans)
```


``` r
experiment_folder <- file.path("..", "..")
experiment_name   <- "Experiment 1 (implicit)"

group_folder <- file.path(experiment_folder, "dataset", "group_data")

median_file  <- file.path(group_folder, "group_median_long.tsv")
benefit_file <- file.path(group_folder, "group_benefit.tsv")
```


``` r
median_rt <- read.delim(median_file)

median_rt$sub       <- factor(median_rt$sub)
median_rt$group     <- factor(median_rt$group)
median_rt$frequency <- factor(median_rt$frequency)
median_rt$valid     <- factor(median_rt$valid)
head(median_rt)
```

```
##          sub group frequency valid rt_median
## 1 sub-01-old   old        hf     1    1917.0
## 2 sub-01-old   old        hf     0    2161.0
## 3 sub-01-old   old        lf     1    1848.5
## 4 sub-01-old   old        lf     0    2145.5
## 5 sub-02-old   old        hf     1    1848.0
## 6 sub-02-old   old        hf     0    1771.0
```

``` r
anova_result <- ezANOVA(
  data     = median_rt,
  dv       = rt_median,
  wid      = sub,
  within   = .(frequency, valid),
  between  = .(group),
  detailed = TRUE,
  type     = 3
)
```

```
## Warning: Data is unbalanced (unequal N per group). Make sure you specified a well-considered value for the type
## argument to ezANOVA().
```

``` r
anova_result$ANOVA
```

```
##                  Effect DFn DFd          SSn       SSd           F            p p<.05         ges
## 1           (Intercept)   1  43 304648806.74 9855680.9 1329.172362 5.682881e-34     * 0.961895229
## 2                 group   1  43  53763967.55 9855680.9  234.570358 5.064413e-19     * 0.816679371
## 3             frequency   1  43    202192.62  916397.5    9.487458 3.599335e-03     * 0.016477769
## 5                 valid   1  43   1073347.80  908775.9   50.786949 8.444075e-09     * 0.081674425
## 4       group:frequency   1  43     22622.67  916397.5    1.061520 3.086293e-01       0.001871024
## 6           group:valid   1  43    188551.35  908775.9    8.921570 4.639819e-03     * 0.015383170
## 7       frequency:valid   1  43    104700.78  387583.7   11.615901 1.430626e-03     * 0.008600968
## 8 group:frequency:valid   1  43     48477.03  387583.7    5.378225 2.520804e-02     * 0.004000773
```

# Benefit


``` r
benefit_wide <- read.delim(benefit_file)

benefit <- benefit_wide %>%
  select(sub   = group.subject,
         group = group,
         hf    = hf_benefit_median,
         lf    = lf_benefit_median) %>%
  pivot_longer(cols = c(hf, lf), names_to = "frequency", values_to = "benefit")

benefit$sub       <- factor(benefit$sub)
benefit$group     <- factor(benefit$group)
benefit$frequency <- factor(benefit$frequency)
head(benefit)
```

```
## # A tibble: 6 × 4
##   sub        group frequency benefit
##   <fct>      <fct> <fct>       <dbl>
## 1 sub-01-old old   hf          244  
## 2 sub-01-old old   lf          297  
## 3 sub-02-old old   hf          -77  
## 4 sub-02-old old   lf          238  
## 5 sub-03-old old   hf          230. 
## 6 sub-03-old old   lf          -62.5
```


``` r
benefit$frequency <- factor(benefit$frequency, levels = c("hf", "lf"))
benefit_vs_zero <- data.frame()
hf_vs_lf        <- data.frame()
```


``` r
for (g in levels(benefit$group)) {

  one_group <- droplevels(benefit[benefit$group == g, ])

  fit_group <- aov_ez(
    id     = "sub",
    dv     = "benefit",
    data   = one_group,
    within = "frequency",
    type   = 3
  )

  emm_freq <- emmeans(fit_group, ~ frequency, model = "multivariate")

  vs_zero <- as.data.frame(test(emm_freq, null = 0))
  vs_zero$group <- g

  hf_lf <- as.data.frame(contrast(emm_freq, method = "pairwise", adjust = "none"))
  hf_lf$group <- g

  benefit_vs_zero <- rbind(benefit_vs_zero, vs_zero)
  hf_vs_lf <- rbind(hf_vs_lf, hf_lf)
}
```


``` r
benefit_vs_zero$p_fdr <- p.adjust(benefit_vs_zero$p.value, method = "BH")
hf_vs_lf$p_fdr        <- p.adjust(hf_vs_lf$p.value, method = "BH")

# SD = SE * sqrt(n), with n = df + 1
benefit_vs_zero$SD <- benefit_vs_zero$SE * sqrt(benefit_vs_zero$df + 1)
hf_vs_lf$SD        <- hf_vs_lf$SE * sqrt(hf_vs_lf$df + 1)

benefit_vs_zero
```

```
##  frequency emmean   SE df t.ratio p.value group    p_fdr    SD
##  hf         302.1 72.3 19   4.176  0.0005 old   5.12e-04 323.5
##  lf         139.0 32.3 19   4.307  0.0004 old   5.07e-04 144.3
##  hf         105.8 13.1 24   8.060 <0.0001 young 1.11e-07  65.6
##  lf          74.8 13.2 24   5.645 <0.0001 young 1.64e-05  66.2
```

``` r
hf_vs_lf
```

```
##  contrast estimate   SE df t.ratio p.value group  p_fdr    SD
##  hf - lf       163 61.3 19   2.662  0.0154 old   0.0308 274.0
##  hf - lf        31 14.3 24   2.163  0.0407 young 0.0407  71.7
```
# Effect size (Cohen's d) and 95% CI


``` r
library(effectsize)

effect_vs_zero <- data.frame()
effect_hf_lf   <- data.frame()

for (g in levels(benefit$group)) {

  one_group <- benefit_wide[benefit_wide$group == g, ]

  # benefit vs 0 (one-sample): d = mean / sd
  for (f in c("hf", "lf")) {
    x  <- one_group[[paste0(f, "_benefit_median")]]
    tt <- t.test(x, mu = 0)
    d  <- cohens_d(x, mu = 0, ci = 0.95)
    effect_vs_zero <- rbind(effect_vs_zero, data.frame(
      group = g, frequency = f, n = length(x),
      mean = mean(x), ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
      d = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
    ))
  }

  # hf vs lf (paired): d_z = mean(hf - lf) / sd(hf - lf)
  diff <- one_group$hf_benefit_median - one_group$lf_benefit_median
  tt   <- t.test(diff, mu = 0)
  d    <- cohens_d(diff, mu = 0, ci = 0.95)
  effect_hf_lf <- rbind(effect_hf_lf, data.frame(
    group = g, contrast = "hf - lf", n = length(diff),
    mean_diff = mean(diff), ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
    d_z = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
  ))
}

effect_vs_zero
```

```
##   group frequency  n    mean  ci95_low ci95_high         d d_ci95_low d_ci95_high
## 1   old        hf 20 302.100 150.69163  453.5084 0.9338133  0.3971334    1.453550
## 2   old        lf 20 138.975  71.44347  206.5065 0.9631398  0.4211389    1.487997
## 3 young        hf 25 105.780  78.69334  132.8667 1.6120053  1.0052978    2.203958
## 4 young        lf 25  74.760  47.42606  102.0939 1.1289778  0.6172880    1.626310
```

``` r
effect_hf_lf
```

```
##   group contrast  n mean_diff ci95_low ci95_high       d_z d_ci95_low d_ci95_high
## 1   old  hf - lf 20   163.125 34.86690 291.38310 0.5952439  0.1117803   1.0655204
## 2 young  hf - lf 25    31.020  1.42173  60.61827 0.4326073  0.0180500   0.8389679
```


``` r
knitr::knit("1_group_ANOVA.rmd", "1_group_ANOVA.md")
```

```
## 
## 
## processing file: 1_group_ANOVA.rmd
```

```
## 1/18                   
## 2/18 [unnamed-chunk-19]
## 3/18                   
## 4/18 [unnamed-chunk-20]
## 5/18                   
## 6/18 [unnamed-chunk-21]
## 7/18                   
## 8/18 [unnamed-chunk-22]
## 9/18                   
## 10/18 [unnamed-chunk-23]
## 11/18                   
## 12/18 [unnamed-chunk-24]
## 13/18                   
## 14/18 [unnamed-chunk-25]
## 15/18                   
## 16/18 [unnamed-chunk-26]
## 17/18                   
## 18/18 [unnamed-chunk-27]
```

```
## output file: 1_group_ANOVA.md
```

```
## [1] "1_group_ANOVA.md"
```
