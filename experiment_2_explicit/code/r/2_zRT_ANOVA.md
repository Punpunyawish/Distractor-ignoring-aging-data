---
title: "Experiment 2 (explicit): group ANOVA (z-scored RT)"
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
experiment_name   <- "Experiment 2 (explicit)"

group_folder <- file.path(experiment_folder, "dataset", "group_data")

median_file  <- file.path(group_folder, "group_z_median_long.tsv")
benefit_file <- file.path(group_folder, "group_z_benefit.tsv")
```


``` r
median_zrt <- read.delim(median_file)

median_zrt$sub       <- factor(median_zrt$sub)
median_zrt$group     <- factor(median_zrt$group)
median_zrt$frequency <- factor(median_zrt$frequency)
median_zrt$valid     <- factor(median_zrt$valid)
head(median_zrt)
```

```
##          sub group frequency valid   z_median
## 1 sub-01-old   old        hf     1 -0.5519911
## 2 sub-01-old   old        hf     0  1.2400994
## 3 sub-01-old   old        lf     1 -0.3521099
## 4 sub-01-old   old        lf     0  0.7787767
## 5 sub-02-old   old        hf     1 -0.2549459
## 6 sub-02-old   old        hf     0  0.3024334
```

``` r
anova_result <- ezANOVA(
  data     = median_zrt,
  dv       = z_median,
  wid      = sub,
  within   = .(frequency, valid),
  between  = .(group),
  detailed = TRUE,
  type     = 3
)
anova_result$ANOVA
```

```
##                  Effect DFn DFd       SSn       SSd          F            p p<.05         ges
## 1           (Intercept)   1  40 1.2015948 2.8894665 16.6341407 2.097607e-04     * 0.100598549
## 2                 group   1  40 0.2612698 2.8894665  3.6168584 6.441589e-02       0.023742885
## 3             frequency   1  40 2.3510124 2.0895730 45.0046482 4.784822e-08     * 0.179550586
## 5                 valid   1  40 8.2088345 5.0684997 64.7831505 6.788993e-10     * 0.433145153
## 4       group:frequency   1  40 0.9600429 2.0895730 18.3777811 1.109643e-04     * 0.082034594
## 6           group:valid   1  40 0.1023782 5.0684997  0.8079567 3.741043e-01       0.009439923
## 7       frequency:valid   1  40 0.1713940 0.6953206  9.8598532 3.171615e-03     * 0.015703682
## 8 group:frequency:valid   1  40 0.1973104 0.6953206 11.3507556 1.679503e-03     * 0.018035401
```

# Benefit


``` r
benefit_wide <- read.delim(benefit_file)

benefit <- benefit_wide %>%
  select(sub   = group.subject,
         group = group,
         hf    = hf_benefit_z_median,
         lf    = lf_benefit_z_median) %>%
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
## 1 sub-01-old old   hf          1.79 
## 2 sub-01-old old   lf          1.13 
## 3 sub-02-old old   hf          0.557
## 4 sub-02-old old   lf          0.382
## 5 sub-03-old old   hf          0.691
## 6 sub-03-old old   lf          0.103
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
##  frequency emmean     SE df t.ratio p.value group    p_fdr    SD
##  hf         0.624 0.1060 20   5.891 <0.0001 old   1.23e-05 0.485
##  lf         0.359 0.0869 20   4.132  0.0005 old   5.17e-04 0.398
##  hf         0.388 0.0647 20   5.994 <0.0001 young 1.23e-05 0.297
##  lf         0.397 0.0670 20   5.933 <0.0001 young 1.23e-05 0.307
```

``` r
hf_vs_lf
```

```
##  contrast estimate     SE df t.ratio p.value group    p_fdr    SD
##  hf - lf   0.26484 0.0512 20   5.174 <0.0001 old   9.22e-05 0.235
##  hf - lf  -0.00932 0.0633 20  -0.147  0.8844 young 8.84e-01 0.290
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
    x  <- one_group[[paste0(f, "_benefit_z_median")]]
    tt <- t.test(x, mu = 0)
    d  <- cohens_d(x, mu = 0, ci = 0.95)
    effect_vs_zero <- rbind(effect_vs_zero, data.frame(
      group = g, frequency = f, n = length(x),
      mean = mean(x), ci95_low = tt$conf.int[1], ci95_high = tt$conf.int[2],
      d = d$Cohens_d, d_ci95_low = d$CI_low, d_ci95_high = d$CI_high
    ))
  }

  # hf vs lf (paired): d_z = mean(hf - lf) / sd(hf - lf)
  diff <- one_group$hf_benefit_z_median - one_group$lf_benefit_z_median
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
##   group frequency  n      mean  ci95_low ci95_high         d d_ci95_low d_ci95_high
## 1   old        hf 21 0.6238895 0.4029567 0.8448223 1.2854183  0.6940496    1.859297
## 2   old        lf 21 0.3590451 0.1777748 0.5403155 0.9016114  0.3837907    1.403539
## 3 young        hf 21 0.3880639 0.2530249 0.5231030 1.3080998  0.7119574    1.886722
## 4 young        lf 21 0.3973835 0.2576632 0.5371037 1.2946353  0.7013317    1.870436
```

``` r
effect_hf_lf
```

```
##   group contrast  n    mean_diff   ci95_low ci95_high       d_z d_ci95_low d_ci95_high
## 1   old  hf - lf 21  0.264844372  0.1580724 0.3716163  1.129095  0.5694309   1.6716487
## 2 young  hf - lf 21 -0.009319535 -0.1412821 0.1226431 -0.032147 -0.4595618   0.3960657
```


``` r
knitr::knit("2_zRT_ANOVA.rmd", "2_zRT_ANOVA.md")
```

```
## 
## 
## processing file: 2_zRT_ANOVA.rmd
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
## output file: 2_zRT_ANOVA.md
```

```
## [1] "2_zRT_ANOVA.md"
```
